// Lista de inscritos da apresentação online, aberta pelo link secreto brandpartner.team/inscritos#k=<chave>
// (a mesma chave da lista do Brazilian Conference). A chave fica no fragmento (#), que o navegador
// não envia ao servidor da página; ela só vai para o Worker, no header Authorization.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, MapPin, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_LISTA_INSCRITOS } from "./data";

interface Inscrito {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  horario_id: string | null;
  sessao_inicio: string | null;
  sessao_local: string | null;
  fuso_aparelho: string | null;
  fuso_gmt: string | null;
  fuso_nome: string | null;
  idioma: string | null;
  ip_pais: string | null;
  ip_estado: string | null;
  ip_estado_codigo: string | null;
  ip_cidade: string | null;
  ip_cep: string | null;
  ip_latitude: number | null;
  ip_longitude: number | null;
  ip_fuso: string | null;
  ip_continente: string | null;
  ip_provedor: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  referrer: string | null;
  pagina: string | null;
  everwebinar_user_id: string | null;
  sala_url: string | null;
  replay_url: string | null;
  criado_em: string;
}

type State =
  | { status: "loading" }
  | { status: "no-key" }
  | { status: "denied" }
  | { status: "error" }
  | { status: "ok"; inscritos: Inscrito[] };

function keyFromHash() {
  return new URLSearchParams(window.location.hash.slice(1)).get("k") ?? "";
}

// Datas no horário de Brasília, de quem administra.
const dataBrasilia = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const fmt = (iso: string | null) => (iso ? dataBrasilia.format(new Date(iso)) : "");

const nomeDoPais = new Intl.DisplayNames(["pt-BR"], { type: "region" });
function pais(codigo: string | null) {
  if (!codigo) return "";
  try {
    return nomeDoPais.of(codigo) ?? codigo;
  } catch {
    return codigo;
  }
}

/** "Tietê, SP, Brasil" com o que existir. */
function local(i: Inscrito) {
  return [i.ip_cidade, i.ip_estado_codigo || i.ip_estado, pais(i.ip_pais)].filter(Boolean).join(", ");
}

function formatPhone(e164: string) {
  if (e164.startsWith("+1") && e164.length === 12) {
    return `+1 (${e164.slice(2, 5)}) ${e164.slice(5, 8)}-${e164.slice(8)}`;
  }
  if (e164.startsWith("+55") && e164.length >= 13) {
    const n = e164.slice(3);
    return `+55 (${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}`;
  }
  return e164;
}

const COLUNAS_CSV: [string, (i: Inscrito) => string | number | null][] = [
  ["Data da inscrição (Brasília)", (i) => fmt(i.criado_em)],
  ["Nome", (i) => i.nome],
  ["E-mail", (i) => i.email],
  ["Telefone", (i) => i.telefone],
  ["Sessão (como a pessoa viu)", (i) => i.sessao_local],
  ["Sessão (Brasília)", (i) => fmt(i.sessao_inicio)],
  ["Fuso do aparelho", (i) => i.fuso_aparelho],
  ["Fuso (GMT)", (i) => i.fuso_gmt],
  ["Nome do fuso", (i) => i.fuso_nome],
  ["Idioma", (i) => i.idioma],
  ["País (IP)", (i) => pais(i.ip_pais)],
  ["Estado (IP)", (i) => i.ip_estado],
  ["UF (IP)", (i) => i.ip_estado_codigo],
  ["Cidade (IP)", (i) => i.ip_cidade],
  ["CEP (IP)", (i) => i.ip_cep],
  ["Latitude (IP)", (i) => i.ip_latitude],
  ["Longitude (IP)", (i) => i.ip_longitude],
  ["Fuso (IP)", (i) => i.ip_fuso],
  ["Provedor de internet", (i) => i.ip_provedor],
  ["utm_source", (i) => i.utm_source],
  ["utm_medium", (i) => i.utm_medium],
  ["utm_campaign", (i) => i.utm_campaign],
  ["utm_content", (i) => i.utm_content],
  ["utm_term", (i) => i.utm_term],
  ["Página de origem (referrer)", (i) => i.referrer],
  ["Página da inscrição", (i) => i.pagina],
  ["ID no EverWebinar", (i) => i.everwebinar_user_id],
  ["Link individual da sala", (i) => i.sala_url],
  ["Link individual do replay", (i) => i.replay_url],
];

/** Copia o link individual da sala (para mandar por e-mail ou WhatsApp). */
function CopiarLink({ url }: { url: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(url).then(() => {
          setCopiado(true);
          setTimeout(() => setCopiado(false), 1500);
        });
      }}
      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
    >
      {copiado ? <Check className="size-3" /> : <Copy className="size-3" />}
      {copiado ? "Link copiado" : "Copiar link da sala"}
    </button>
  );
}

function downloadCsv(inscritos: Inscrito[]) {
  const cell = (v: string | number | null) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const rows = [COLUNAS_CSV.map(([titulo]) => titulo), ...inscritos.map((i) => COLUNAS_CSV.map(([, valor]) => valor(i)))];
  // BOM para o Excel abrir os acentos certos.
  const csv = "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `inscritos-apresentacao-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const Inscritos = () => {
  const [state, setState] = useState<State>({ status: "loading" });
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    const key = keyFromHash();
    if (!key) return setState({ status: "no-key" });
    setState((prev) => (prev.status === "ok" ? prev : { status: "loading" }));
    try {
      const res = await fetch(`${API_LISTA_INSCRITOS}/inscritos`, {
        headers: { Authorization: `Bearer ${key}` },
        cache: "no-store",
      });
      if (res.status === 401) return setState({ status: "denied" });
      if (!res.ok) return setState({ status: "error" });
      const data = (await res.json()) as { inscritos: Inscrito[] };
      setState({ status: "ok", inscritos: data.inscritos });
    } catch {
      setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [load]);

  const inscritos = state.status === "ok" ? state.inscritos : [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inscritos;
    return inscritos.filter((i) =>
      [i.nome, i.email, i.telefone, local(i), i.fuso_nome, i.utm_source].join(" ").toLowerCase().includes(q),
    );
  }, [inscritos, query]);

  const hoje = useMemo(() => {
    const dia = (iso: string) => dataBrasilia.format(new Date(iso)).slice(0, 10);
    const agora = dia(new Date().toISOString());
    return inscritos.filter((i) => dia(i.criado_em) === agora).length;
  }, [inscritos]);
  const foraDoBrasil = useMemo(() => inscritos.filter((i) => i.ip_pais && i.ip_pais !== "BR").length, [inscritos]);

  return (
    <div className="bc-theme min-h-svh">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
        <header className="flex flex-col gap-1">
          <p className="text-xs font-normal uppercase tracking-[0.2em] text-muted-foreground">Apresentação online · LifeWave</p>
          <h1 className="bc-display text-4xl font-light text-[#0b2a5c]">Inscritos</h1>
        </header>

        {state.status === "loading" && <Message>Carregando a lista…</Message>}
        {state.status === "no-key" && (
          <Message>Esta página só abre pelo link de acesso completo. Confira se copiou o endereço inteiro.</Message>
        )}
        {state.status === "denied" && (
          <Message>Link de acesso inválido ou desatualizado. Use o mesmo link de acesso da lista do Brazilian Conference.</Message>
        )}
        {state.status === "error" && (
          <Message>
            Não foi possível carregar a lista agora.{" "}
            <button onClick={load} className="text-primary underline-offset-4 hover:underline">
              Tentar de novo
            </button>
          </Message>
        )}

        {state.status === "ok" && (
          <>
            <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
              <Stat label="Total de inscritos" value={inscritos.length} />
              <Stat label="Hoje" value={hoje} />
              <Stat label="Fora do Brasil" value={foraDoBrasil} />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por nome, e-mail, telefone, cidade ou origem"
                  className="h-10 bg-white pl-9 font-light"
                  aria-label="Buscar inscritos"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="lg" onClick={load} className="h-10 bg-white font-normal">
                  <RefreshCw /> Atualizar
                </Button>
                <Button
                  size="lg"
                  onClick={() => downloadCsv(filtered)}
                  disabled={filtered.length === 0}
                  className="h-10 bg-[#0b2a5c] font-normal text-white hover:bg-[#0b2a5c]/90"
                >
                  <Download /> Baixar CSV
                </Button>
              </div>
            </div>

            {inscritos.length === 0 ? (
              <Message>Ainda não há inscrições. Elas aparecem aqui assim que alguém se inscrever na apresentação.</Message>
            ) : filtered.length === 0 ? (
              <Message>Nenhum inscrito encontrado para "{query}".</Message>
            ) : (
              <div className="overflow-hidden rounded-xl border bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="hidden border-b bg-[color-mix(in_oklch,var(--background),var(--primary)_4%)] text-xs uppercase tracking-wider text-muted-foreground lg:table-header-group">
                    <tr>
                      <th className="px-4 py-3 font-normal">Inscrição</th>
                      <th className="px-4 py-3 font-normal">Nome e contato</th>
                      <th className="px-4 py-3 font-normal">Sessão</th>
                      <th className="px-4 py-3 font-normal">Localização</th>
                      <th className="px-4 py-3 font-normal">Origem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filtered.map((i) => (
                      <tr key={i.id} className="flex flex-col gap-1 px-4 py-3 align-top lg:table-row lg:p-0">
                        <td className="order-last text-xs text-muted-foreground tabular-nums lg:order-none lg:px-4 lg:py-3 lg:text-sm lg:whitespace-nowrap">
                          {fmt(i.criado_em)}
                        </td>
                        <td className="lg:px-4 lg:py-3">
                          <div className="font-normal text-foreground">{i.nome}</div>
                          <a href={`mailto:${i.email}`} className="block break-all font-light hover:text-primary">{i.email}</a>
                          <a
                            href={`https://wa.me/${i.telefone.slice(1)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="block font-light tabular-nums hover:text-primary"
                          >
                            {formatPhone(i.telefone)}
                          </a>
                        </td>
                        <td className="font-light lg:px-4 lg:py-3">
                          <div>{i.sessao_local || "—"}</div>
                          {i.sessao_inicio && (
                            <div className="text-xs text-muted-foreground">{fmt(i.sessao_inicio)} em Brasília</div>
                          )}
                          {i.sala_url && <CopiarLink url={i.sala_url} />}
                          {i.everwebinar_user_id && (
                            <div className="text-xs text-muted-foreground">ID EverWebinar: {i.everwebinar_user_id}</div>
                          )}
                        </td>
                        <td className="font-light lg:px-4 lg:py-3">
                          <div className="flex items-center gap-1">
                            {local(i) || "—"}
                            {i.ip_latitude != null && i.ip_longitude != null && (
                              <a
                                href={`https://www.google.com/maps?q=${i.ip_latitude},${i.ip_longitude}`}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Ver no mapa"
                                className="text-muted-foreground hover:text-primary"
                              >
                                <MapPin className="size-3.5" />
                              </a>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {[i.fuso_nome, i.fuso_gmt].filter(Boolean).join(" · ") || "—"}
                          </div>
                        </td>
                        <td className="font-light lg:px-4 lg:py-3">
                          {i.utm_source ? (
                            <>
                              <div>{i.utm_source}</div>
                              {i.utm_campaign && <div className="text-xs text-muted-foreground">{i.utm_campaign}</div>}
                            </>
                          ) : (
                            <span className="text-muted-foreground">Direto</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border bg-white px-4 py-3">
      <span className="text-xs font-light text-muted-foreground">{label}</span>
      <span className="bc-display text-3xl font-light tabular-nums text-[#0b2a5c]">{value}</span>
    </div>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border bg-white px-4 py-6 font-light text-muted-foreground">{children}</p>;
}

export default Inscritos;
