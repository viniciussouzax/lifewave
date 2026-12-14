// O card de inscrição do Brazilian Conference (braziliancon/form.tsx) para a apresentação:
// mesmos campos e visual (nome, telefone com país/DDI, e-mail, botão com seta) + o horário, num
// dropdown no mesmo estilo. A inscrição vai pela API do EverWebinar (rota do brandpartner.team) e,
// depois do envio, a pessoa segue para a sala de espera.
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { isSupportedCountry, parsePhoneNumber, type Country } from "react-phone-number-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { PhoneInput, isValidPhoneNumber, paisDoAparelho } from "@/components/ui/phone-input";
import { track } from "@/lib/track";
import { comprovanteRapido } from "@/lib/turnstileNavegador";
import { API_INSCRICAO, API_LISTA_INSCRITOS, API_NUMERO, SALA_STORAGE, SALA_URL, comOrigem, dataDoHorario, guardarPid, fusoDoNavegador, nomeDoFuso, origemAtual, quandoComeca, webinar, type Horario } from "./data";

interface LeadFormData {
  name: string;
  phone: string;
  email: string;
}

type LeadFormErrors = Partial<Record<keyof LeadFormData | "horario" | "geral", string>>;

const EMPTY_FORM: LeadFormData = { name: "", phone: "", email: "" };

/** Quem vem da sala escolher um novo horário (`?remarcar=1`) encontra os dados já preenchidos, se este aparelho os tem. */
function dadosIniciais(): LeadFormData {
  try {
    if (!new URLSearchParams(location.search).has("remarcar")) return EMPTY_FORM;
    const c = JSON.parse(localStorage.getItem("bp_contato") || "null");
    return c ? { name: String(c.nome ?? ""), email: String(c.email ?? ""), phone: c.ddi && c.telefone ? `${c.ddi}${c.telefone}` : "" } : EMPTY_FORM;
  } catch {
    return EMPTY_FORM;
  }
}

// País inicial do telefone quando o IP não diz: fuso do aparelho, depois o idioma, depois EUA.
const PAIS_RESERVA: Country = paisDoAparelho();

// Nome do país em português, para o fuso fora do Brasil.
const nomeDoPais = new Intl.DisplayNames(["pt-BR"], { type: "region" });

// Fuso do aparelho por extenso, à direita de "Começa em…" em cada horário da lista:
// "horário de Brasília", "horário do Leste, Estados Unidos". Fora do Brasil vai o país pelo IP,
// porque o nome do fuso sozinho não diz o país; se o nome já cita o país, não repete.
function fusoDaLista(pais?: string | null) {
  const fuso = nomeDoFuso();
  if (!/^Horário /.test(fuso)) return fuso; // navegador antigo: "GMT-3"
  const horario = fuso.replace(/^Horário Reino Unido$/, "Horário do Reino Unido").replace(/^Horário/, "horário");
  let nome = "";
  try {
    nome = pais && pais !== "BR" ? nomeDoPais.of(pais) ?? "" : "";
  } catch {
    /* código inválido: sem país */
  }
  return nome && !horario.includes(nome) ? `${horario}, ${nome}` : horario;
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

const LeadCard = ({
  id = "inscricao",
  className,
  horarios,
  carregando,
  horario,
  onHorario,
  paisDetectado,
  aoVivo = false,
}: {
  id?: string;
  className?: string;
  horarios: Horario[];
  carregando: boolean;
  horario: string;
  onHorario: (id: string) => void;
  /** País pelo IP de quem acessa (vem da API); sem ele, o de reserva. */
  paisDetectado?: string | null;
  /** A sessão escolhida acabou de começar (o minuto "Ao vivo"): o botão vira "Entrar agora". */
  aoVivo?: boolean;
}) => {
  const paisInicial: Country = paisDetectado && isSupportedCountry(paisDetectado) ? (paisDetectado as Country) : PAIS_RESERVA;
  const [formData, setFormData] = useState<LeadFormData>(dadosIniciais);
  const [errors, setErrors] = useState<LeadFormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  // Trava na hora do primeiro clique: o `disabled` só vale depois que a tela redesenha, e um clique duplo
  // rápido chegava antes (dois envios). Solta só quando dá erro; no sucesso a página vai para a sala.
  const enviando = useRef(false);
  // O formulário nasce depois da página: o navegador não acha a âncora do link (/#inscricao) e fica no topo.
  useEffect(() => { if (location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView(); }, [id]);
  // Voltou da sala pelo botão Voltar (a página vem do cache, ainda travada): solta para poder enviar de novo.
  useEffect(() => {
    const voltou = (e: PageTransitionEvent) => { if (e.persisted) { enviando.current = false; setStatus("idle"); } };
    window.addEventListener("pageshow", voltou);
    return () => window.removeEventListener("pageshow", voltou);
  }, []);
  // Número sem WhatsApp não recebe o link nem os lembretes: avisa embaixo do campo, sem barrar a inscrição.
  const [semWhatsapp, setSemWhatsapp] = useState(false);
  const telefone = formData.phone;
  useEffect(() => {
    setSemWhatsapp(false);
    if (!telefone || !isValidPhoneNumber(telefone)) return;
    const pedido = new AbortController();
    const espera = setTimeout(() => {
      fetch(API_NUMERO, { method: "POST", signal: pedido.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ telefone }) })
        .then((r) => r.json())
        .then((j) => { if (!pedido.signal.aborted) setSemWhatsapp(j.existe === false); })
        .catch(() => { /* sem resposta: sem aviso */ });
    }, 400);
    return () => { clearTimeout(espera); pedido.abort(); };
  }, [telefone]);
  const escolhido = horarios.find((h) => h.id === horario);
  const fusoLista = fusoDaLista(paisDetectado);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name as keyof LeadFormData] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = (data: LeadFormData): LeadFormErrors => {
    const nextErrors: LeadFormErrors = {};
    if (!horario) nextErrors.horario = "Escolha uma data.";
    if (data.name.trim().split(/\s+/).length < 2) nextErrors.name = "Informe nome e sobrenome.";
    if (!validateEmail(data.email.trim())) nextErrors.email = "Informe um e-mail válido.";
    if (!data.phone) nextErrors.phone = "Informe seu telefone.";
    else if (!isValidPhoneNumber(data.phone)) nextErrors.phone = "Confira o número e o país (DDI).";
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando.current) return;
    const nextErrors = validate(formData);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      document.getElementById(first === "horario" ? "lead-horario" : `lead-${first}`)?.focus();
      return;
    }
    setErrors({});
    enviando.current = true;
    setStatus("sending");

    const fone = parsePhoneNumber(formData.phone);
    try {
      // Comprovante do Turnstile (navegador de verdade), se já estiver pronto: o cadastro não espera por ele
      // e a API do site inscreve com ou sem (anota qual foi, para auditar).
      const turnstile = await comprovanteRapido();
      const res = await fetch(API_INSCRICAO, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turnstile,
          horario,
          nome: formData.name.trim(),
          email: formData.email.trim(),
          ddi: fone ? `+${fone.countryCallingCode}` : "",
          telefone: fone ? String(fone.nationalNumber) : "",
          consentimento: false,
          // Inscrever-se é aceitar o link e os lembretes pelo WhatsApp (dono, 17/11/2026); o aviso fica abaixo do botão.
          whatsapp: true,
          fuso: fusoDoNavegador(),
          origem: origemAtual(),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) {
        const map: Record<string, keyof LeadFormErrors> = { nome: "name", email: "email", telefone: "phone", horario: "horario" };
        const next: LeadFormErrors = {};
        if (j.erros) for (const [k, v] of Object.entries(j.erros as Record<string, string>)) next[map[k] ?? "geral"] = v;
        else next.geral = j.error || "Não foi possível concluir a sua inscrição agora. Tente de novo em instantes.";
        setErrors(next);
        enviando.current = false;
        setStatus("idle");
        return;
      }

      // Lead no pixel e na API de Conversões (mesmo event_id; dados pessoais só vão ao servidor, que faz o hash).
      // Já inscrita: nada daqui para baixo pode virar mensagem de erro (ela tentaria de novo).
      try {
        track("lead", { lead_source: "webinar-home" }, {
          user: { name: formData.name.trim(), email: formData.email.trim(), phone: formData.phone },
        });
      } catch {
        /* o rastreamento não segura a ida para a sala */
      }
      // Cópia na nossa lista de inscritos, com a localização do aparelho; a do IP o Worker
      // acrescenta. keepalive: o envio termina mesmo com a ida para a sala logo em seguida.
      fetch(API_LISTA_INSCRITOS, {
        method: "POST",
        keepalive: true,
        // text/plain: pedido simples, sem a consulta prévia (preflight) que o JSON entre domínios exige;
        // com a ida para a sala logo depois, a consulta podia cortar o envio. O worker lê como JSON.
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({
          nome: formData.name.trim(),
          email: formData.email.trim(),
          telefone: formData.phone,
          horario_id: horario,
          sessao_inicio: escolhido?.inicio ?? null,
          sessao_local: escolhido ? dataDoHorario(escolhido) : null,
          fuso_aparelho: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
          fuso_gmt: fusoDoNavegador(),
          fuso_nome: nomeDoFuso(),
          idioma: navigator.language,
          origem: origemAtual(),
          referrer: document.referrer || null,
          pagina: location.href,
          // Quem é no EverWebinar: id do inscrito e os links individuais (sala ao vivo e replay).
          everwebinar_user_id: j.sala?.userId || null,
          sala_url: j.sala?.liveRoomUrl || null,
          replay_url: j.sala?.replayRoomUrl || null,
        }),
      }).catch(() => {
        /* a inscrição no EverWebinar já valeu; a cópia é complementar */
      });
      try {
        localStorage.setItem(SALA_STORAGE, JSON.stringify({ nome: formData.name.trim().split(/\s+/)[0], pid: j.pid, ...j.sala }));
      } catch {
        /* sem armazenamento: a sala mostra o aviso de abrir pelo e-mail */
      }
      try {
        // O contato fica NESTE navegador para o formulário do /next-step vir preenchido (nunca vai por URL).
        const f = parsePhoneNumber(formData.phone);
        localStorage.setItem("bp_contato", JSON.stringify({
          nome: formData.name.trim(), email: formData.email.trim(),
          ddi: f ? `+${f.countryCallingCode}` : "", telefone: f ? String(f.nationalNumber) : "",
        }));
      } catch {
        /* sem armazenamento: o /next-step pede os dados de novo */
      }
      guardarPid(j.pid);
      // Direto para a sala de espera; o botão segue em "Enviando…" até a página trocar.
      window.location.href = comOrigem(SALA_URL);
    } catch {
      setErrors({ geral: "Sem conexão. Confira a internet e tente de novo." });
      enviando.current = false;
      setStatus("idle");
    }
  };

  return (
    <div
      id={id}
      className={cn(
        "flex scroll-mt-6 flex-col gap-6 rounded-2xl border border-white/60 bg-white/90 p-6 text-left shadow-[0_30px_60px_-30px_rgba(8,40,100,0.55)] backdrop-blur-md sm:p-8",
        className,
      )}
    >
          <div className="flex flex-col gap-1">
            <p className="bc-display text-3xl font-light text-[#0b2a5c]">{webinar.formTitle}</p>
            <p className="text-sm font-normal text-foreground">
              {webinar.formText}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-horario" className="text-sm font-medium text-[#0b2a5c]">
                Selecione o melhor horário para você
                <span className="sr-only"> ({fusoLista})</span>
              </Label>
              <Select
                value={horario}
                onValueChange={(v) => {
                  // O Select do Radix manda "" quando as opções chegam depois do valor (carregadas da API): ignora.
                  if (!v) return;
                  onHorario(v);
                  setErrors((prev) => (prev.horario ? { ...prev, horario: undefined } : prev));
                }}
                disabled={carregando || horarios.length === 0}
              >
                <SelectTrigger
                  id="lead-horario"
                  className="w-full bg-white font-light shadow-xs data-[size=default]:h-11"
                  aria-invalid={!!errors.horario}
                >
                  <SelectValue placeholder={carregando ? "Carregando datas…" : horarios.length ? "Selecione uma data" : "Sem datas no momento"}>
                    {escolhido ? dataDoHorario(escolhido) : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent position="popper">
                  {/* Duas linhas, como na página oficial do EverWebinar: a data e quando começa. */}
                  {horarios.map((h) => (
                    <SelectItem key={h.id} value={h.id} className="border-b border-border/60 py-2.5 last:border-b-0">
                      {/* Tamanhos em px: não encolhem com a escala de 90% do computador. */}
                      <span className="flex flex-col gap-1">
                        <span className="text-[12.8px] font-medium text-foreground">{dataDoHorario(h)}</span>
                        {/* "Começa em… · horário de Brasília"; sem espaço, o fuso desce para a linha de baixo. */}
                        {h.inicio && (
                          <span className="flex flex-wrap items-center gap-x-1.5 text-[12.8px] font-light text-muted-foreground">
                            <span>{quandoComeca(h)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{fusoLista}</span>
                          </span>
                        )}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.horario && <p className="text-xs text-destructive">{errors.horario}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-name" className="sr-only">
                Nome completo
              </Label>
              <Input
                id="lead-name"
                name="name"
                autoComplete="name"
                placeholder="Seu nome e sobrenome"
                value={formData.name}
                onChange={handleChange}
                className="h-11 bg-white font-light shadow-xs"
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-email" className="sr-only">
                E-mail
              </Label>
              <Input
                id="lead-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="voce@email.com"
                value={formData.email}
                onChange={handleChange}
                className="h-11 bg-white font-light shadow-xs"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-phone" className="sr-only">
                Telefone / WhatsApp
              </Label>
              <PhoneInput
                id="lead-phone"
                name="phone"
                autoComplete="tel"
                placeholder="Telefone / WhatsApp"
                defaultCountry={paisInicial}
                semSeta
                exemploNoPlaceholder
                value={formData.phone}
                onChange={(phone) => {
                  setFormData((prev) => ({ ...prev, phone }));
                  setErrors((prev) => (prev.phone ? { ...prev, phone: undefined } : prev));
                }}
                aria-invalid={!!errors.phone}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
              <p role="status" className="text-xs text-destructive empty:hidden">
                {semWhatsapp && !errors.phone ? "Não encontramos este número no WhatsApp. Confira o DDD e os números para receber o link da sala." : null}
              </p>
            </div>

            {errors.geral && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{errors.geral}</p>}

            <div className="flex flex-col gap-3 pt-2">
              <Button
                type="submit"
                disabled={status === "sending"}
                className="group relative h-12 w-full cursor-pointer overflow-hidden rounded-full bg-[#0b2a5c] p-0.5 ps-6 pe-14 text-sm font-normal uppercase tracking-wider text-white transition-all duration-500 hover:bg-[#0b2a5c]/90 hover:ps-14 hover:pe-6"
              >
                <span className="relative z-10 transition-all duration-500">
                  {status === "sending" ? "Enviando…" : aoVivo ? "Entrar agora" : "Quero participar"}
                </span>
                <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-white text-[#0b2a5c] transition-all duration-500 group-hover:right-[calc(100%-44px)]">
                  <ArrowUpRight className="size-4" />
                </span>
              </Button>
              <p className="text-center text-xs font-light text-muted-foreground">{webinar.formFooter}</p>
              <p className="text-center text-[11px] font-light leading-snug text-muted-foreground">{webinar.whatsappConsent}</p>
            </div>
          </form>
    </div>
  );
};

export default LeadCard;
