// Sala de espera depois da inscrição, no visual do Brazilian Conference (mesmo fundo, selo,
// contagem e botão). Os dados da inscrição ficam no aparelho (localStorage), nunca na URL.
// O botão "Entrar na sala" fica ativo no início e, logo depois, a pessoa entra sozinha.
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarPlus, Download } from "lucide-react";
import PrismBackground from "@/components/ui/prism-background";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/track";
import Logo from "./logo";
import MenuLateral from "./menu";
import Countdown from "./countdown";
import { DURACAO_MS, SALA_STORAGE, asHora, comOrigem, marcar, pidAtual, pidDoLink, webinar, type Sala } from "./data";

const TITULO_EVENTO = "Apresentação LifeWave";

const jaAcabou = (s: Sala) => !!s.inicio && Date.now() - new Date(s.inicio).getTime() >= DURACAO_MS;

/**
 * A inscrição guardada neste aparelho. O link manda: se ele traz um código, só vale a guardada com o MESMO código
 * (uma antiga, sem código, mostrava "já terminou" a quem tinha acabado de se inscrever).
 */
function lerSala(): Sala | null {
  try {
    const s = JSON.parse(localStorage.getItem(SALA_STORAGE) || "null");
    const doLink = pidDoLink();
    const pid = pidAtual();
    if (!s?.liveRoomUrl || (doLink ? s.pid !== doLink : pid && s.pid && s.pid !== pid)) return null;
    return s;
  } catch {
    return null;
  }
}

/**
 * A inscrição pelo código da pessoa (`/api/pessoa`): a sala de espera aberta em outro aparelho, pelo link
 * do WhatsApp ou do e-mail. Guarda neste aparelho (a sala e quem trouxe) para as próximas páginas.
 */
async function salaDoPid(pid: string): Promise<Sala | null> {
  try {
    const j = await (await fetch(`/api/pessoa?pid=${encodeURIComponent(pid)}`)).json();
    const p = j?.pessoa;
    if (!p?.salaUrl) return null;
    const sala: Sala = { nome: p.primeiroNome || undefined, pid, liveRoomUrl: p.salaUrl, replayRoomUrl: p.replayUrl || undefined, inicio: p.inicio ? new Date(p.inicio).toISOString() : null };
    try {
      localStorage.setItem(SALA_STORAGE, JSON.stringify(sala));
      if (p.codigo && !localStorage.getItem("bp_origem")) localStorage.setItem("bp_origem", JSON.stringify({ v: { utm_source: p.codigo }, em: Date.now() }));
    } catch { /* sem armazenamento: vale só nesta visita */ }
    return sala;
  } catch {
    return null;
  }
}

const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function baixarIcs(inicio: Date, fim: Date, link: string) {
  const conteudo = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//brandpartner.team//apresentacao//PT", "BEGIN:VEVENT",
    `UID:${utc(inicio)}@brandpartner.team`, `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(inicio)}`, `DTEND:${utc(fim)}`,
    `SUMMARY:${TITULO_EVENTO}`, `DESCRIPTION:Link da sala: ${link}`, `URL:${link}`,
    "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", "DESCRIPTION:A apresentação começa em 15 minutos", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([conteudo], { type: "text/calendar" }));
  a.download = "apresentacao-lifewave.ics";
  a.click();
}

// A sala do EverWebinar mostra a própria tela de espera para quem chega antes do início. Para a
// pessoa cair direto na apresentação, a entrada (botão e automática) só abre ATRASO_MS depois do
// início, medido no relógio do servidor: o do aparelho pode estar adiantado alguns segundos.
const ATRASO_MS = 2_000;

/** Diferença (ms) entre o relógio do servidor (cabeçalho Date) e o do aparelho; 0 se não der. */
async function diferencaDoServidor() {
  try {
    const antes = Date.now();
    const res = await fetch(location.href, { method: "HEAD", cache: "no-store" });
    const depois = Date.now();
    const data = res.headers.get("Date");
    // O cabeçalho vem em segundos inteiros (arredondado para baixo): soma meio segundo.
    return data ? new Date(data).getTime() + 500 - (antes + depois) / 2 : 0;
  } catch {
    return 0;
  }
}

export default function SalaDeEspera({ rodape }: { rodape?: React.ReactNode }) {
  const [sala, setSala] = useState<Sala | null>(lerSala);
  // Sem a inscrição neste aparelho, mas com o código da pessoa no link: busca a inscrição dela.
  const [buscando, setBuscando] = useState(() => !sala && !!pidAtual());
  const [gravacao, setGravacao] = useState<string | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const [diferenca, setDiferenca] = useState(0);
  // A entrada automática espera a hora do servidor: com o aparelho adiantado, a diferença ainda 0
  // mandaria a pessoa para a tela de espera do EverWebinar antes do início, e só uma vez.
  const [relogioPronto, setRelogioPronto] = useState(false);
  const inicio = sala?.inicio ? new Date(sala.inicio) : null;

  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    diferencaDoServidor().then((d) => { setDiferenca(d); setRelogioPronto(true); });
    // Aba em segundo plano: o navegador espaça os timers (até 1 min no Chrome). Ao voltar para a
    // aba, a hora é relida na hora, e a entrada automática não espera o próximo tique.
    const aoVoltar = () => { if (document.visibilityState === "visible") setAgora(Date.now()); };
    document.addEventListener("visibilitychange", aoVoltar);
    window.addEventListener("focus", aoVoltar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", aoVoltar);
      window.removeEventListener("focus", aoVoltar);
    };
  }, []);

  // Início no relógio do aparelho, já corrigido pelo do servidor (a contagem usa o mesmo). O mesmo
  // objeto entre os tiques: um Date novo a cada segundo reiniciava o relógio da contagem.
  const alvo = inicio ? inicio.getTime() - diferenca : null;
  const inicioAqui = useMemo(() => (alvo === null ? null : new Date(alvo)), [alvo]);
  const ms = inicioAqui ? inicioAqui.getTime() - agora : 0;
  // O botão abre no zero; a entrada automática espera ATRASO_MS (folga para o relógio do aparelho).
  const aoVivo = !inicio || ms <= 0;
  const marca = sala ? `bp_entrou:${sala.inicio}` : "";
  // Já voltou da sala nesta aba (lido na chegada), ou a apresentação acabou: a página não abre a sala sozinha.
  const [jaEntrou] = useState(() => { try { return !!marca && !!sessionStorage.getItem(marca); } catch { return false; } });
  const encerrada = !!inicio && ms <= -DURACAO_MS;
  // Busca a inscrição pelo código quando o aparelho não tem a certa, e de novo quando a sessão acaba: a pessoa pode
  // ter trocado de horário em outro aparelho, e só o servidor sabe se a gravação está no ar.
  const semSala = !sala;
  useEffect(() => {
    const pid = pidAtual();
    if ((!semSala && !encerrada) || !pid) return;
    void salaDoPid(pid).then((s) => {
      if (s) { setSala(s); setGravacao(jaAcabou(s) ? s.replayRoomUrl ?? null : null); }
      setBuscando(false);
    });
  }, [semSala, encerrada]);
  const textoNoZero = jaEntrou ? "Ao vivo agora." : "Ao vivo agora. Abrindo a sala…";

  const entrar = (modo: "clique" | "automatico") => {
    if (!sala) return;
    track("webinar_entrou", { modo });
    marcar("entrou_sala");
    setTimeout(() => {
      window.location.href = comOrigem(sala.liveRoomUrl);
    }, 300);
  };

  // Logo depois do início, a página leva a pessoa para a sala sozinha (o botão é só reserva).
  // Vale durante a apresentação (`DURACAO_MS`); uma vez por aba e por sessão, para quem volta da
  // sala não ser mandado de novo (e quem se inscreve em outra sessão, na mesma aba, entra nela).
  useEffect(() => {
    if (!sala || !inicio || !relogioPronto) return;
    if (ms <= -ATRASO_MS && !encerrada && !jaEntrou) {
      sessionStorage.setItem(marca, "1");
      entrar("automatico");
    }
  });

  const fim = inicio ? new Date(inicio.getTime() + DURACAO_MS) : null;
  const google =
    inicio && fim && sala
      ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(TITULO_EVENTO)}&dates=${utc(inicio)}/${utc(fim)}&details=${encodeURIComponent(`Link da sala: ${sala.liveRoomUrl}`)}&location=${encodeURIComponent(sala.liveRoomUrl)}`
      : "";

  return (
    <section className="relative w-full">
      <div className="relative flex min-h-svh w-full flex-col overflow-hidden">
        <PrismBackground light="radial-gradient(ellipse 60% 65% at 50% 45%, rgba(236,246,255,0.85) 0%, rgba(236,246,255,0.55) 50%, rgba(236,246,255,0) 80%)" />

        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 pt-6 sm:px-10 sm:pt-8 lg:px-12">
          <a href="/" aria-label="LifeWave Brand Partner" className="block w-1/2 max-w-[200px] shrink-0 md:w-auto">
            <Logo />
          </a>
          <MenuLateral />
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-7 px-6 py-14 text-center">
          {buscando ? (
            <p className="text-[15px] text-[#0b2a5c]/80" role="status">Carregando a sua inscrição…</p>
          ) : sala && encerrada ? (
            <>
              <h1 className="bc-display text-[2.2rem] font-semibold uppercase leading-[1.02] tracking-[0.04em] text-balance text-[#0b2a5c] sm:text-5xl">
                Esta apresentação já terminou
              </h1>
              <p className="max-w-[52ch] text-pretty text-[18px] leading-[1.55] text-[#0b2a5c]/80" role="status">
                {sala.nome ? `${sala.nome}, você` : "Você"} ainda pode assistir: {gravacao ? "veja a gravação agora ou escolha um novo horário." : "escolha um novo horário."}
              </p>
              <div className="flex w-full max-w-sm flex-col gap-3">
                {gravacao && (
                  <Button asChild className="h-12 w-full rounded-full bg-[#0b2a5c] px-8 text-[14px] font-medium uppercase tracking-wider text-white hover:bg-[#0b2a5c]/90">
                    <a href={comOrigem(gravacao)} onClick={() => track("webinar_gravacao")}>Ver a gravação</a>
                  </Button>
                )}
                <Button asChild variant={gravacao ? "outline" : "default"} className={`h-12 w-full rounded-full px-8 text-[14px] font-medium uppercase tracking-wider ${gravacao ? "bg-white/85 text-[#0b2a5c]" : "bg-[#0b2a5c] text-white hover:bg-[#0b2a5c]/90"}`}>
                  <a href={comOrigem("/?remarcar=1#inscricao")} onClick={() => track("webinar_novo_horario")}>Escolher novo horário</a>
                </Button>
              </div>
            </>
          ) : sala ? (
            <>
              <p className="bc-mono text-[14px] font-medium uppercase tracking-widest text-[#0b2a5c]/70">Olá{sala.nome ? `, ${sala.nome}` : ""}!</p>
              <h1 className="bc-display text-[2.2rem] font-semibold uppercase leading-[1.02] tracking-[0.04em] text-balance text-[#0b2a5c] sm:text-5xl">
                {webinar.roomTitle}
              </h1>
              {inicio && (
                <div className="flex items-center gap-3">
                  <div className="bc-mono flex w-12 shrink-0 flex-col items-center overflow-hidden rounded-lg bg-white shadow-sm">
                    <span className="w-full bg-[#0b2a5c] py-0.5 text-center text-[12px] leading-tight font-semibold tracking-wide text-white">
                      {inicio.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "").toUpperCase()}
                    </span>
                    <span className="py-1.5 text-[24px] font-bold leading-none text-[#0b2a5c]">{String(inicio.getDate()).padStart(2, "0")}</span>
                  </div>
                  <p className="bc-mono flex flex-col text-left text-[14px] leading-[1.4] font-medium text-[#0b2a5c]">
                    <span>{inicio.toLocaleDateString("pt-BR", { weekday: "long" }).replace(/^./, (c) => c.toUpperCase())} {asHora(inicio)}</span>
                    <span>{webinar.eyebrow}</span>
                  </p>
                </div>
              )}
              {inicioAqui && (
                <Countdown
                  target={inicioAqui}
                  className="justify-center"
                  noZero={<p role="status" className="text-[17px] font-medium text-[#0b2a5c]">{textoNoZero}</p>}
                />
              )}
              {!aoVivo && <p className="max-w-[52ch] text-pretty text-[15px] leading-[1.5] text-[#0b2a5c]/80">{webinar.roomText}</p>}

              {/* Antes do início, o botão fica desativado de verdade (a sala do EverWebinar ainda não abriu). */}
              <Button
                type="button"
                disabled={!aoVivo}
                onClick={() => entrar("clique")}
                className="group relative h-12 w-full max-w-sm cursor-pointer overflow-hidden rounded-full bg-[#0b2a5c] p-0.5 ps-6 pe-14 text-[14px] font-medium uppercase tracking-wider text-white transition-all duration-500 hover:bg-[#0b2a5c]/90 hover:ps-14 hover:pe-6 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="relative z-10 transition-all duration-500">Entrar na sala</span>
                <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-white text-[#0b2a5c] transition-all duration-500 group-hover:right-[calc(100%-44px)]">
                  <ArrowUpRight className="size-4" />
                </span>
              </Button>

              {inicio && fim && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button asChild variant="outline" className="rounded-full bg-white/85 text-[14px] font-medium">
                    <a href={google} target="_blank" rel="noopener">
                      <CalendarPlus className="size-4" /> Google Agenda
                    </a>
                  </Button>
                  <Button type="button" variant="outline" className="rounded-full bg-white/85 text-[14px] font-medium" onClick={() => baixarIcs(inicio, fim, sala.liveRoomUrl)}>
                    <Download className="size-4" /> Apple / Outlook
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <h1 className="bc-display text-[2.2rem] font-semibold uppercase leading-[1.02] tracking-[0.04em] text-[#0b2a5c] sm:text-5xl">Sala de espera</h1>
              <p className="max-w-[52ch] text-pretty text-[18px] leading-[1.55] text-[#0b2a5c]/80">
                Não encontramos a sua inscrição neste aparelho. O link da sala também está no e-mail de confirmação.
              </p>
              <Button asChild className="h-12 rounded-full bg-[#0b2a5c] px-8 text-[14px] font-medium uppercase tracking-wider text-white hover:bg-[#0b2a5c]/90">
                <a href="/#inscricao">Fazer minha inscrição</a>
              </Button>
            </>
          )}
        </div>

        {rodape}
      </div>
    </section>
  );
}
