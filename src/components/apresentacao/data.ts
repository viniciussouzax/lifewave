import { duracaoMin } from "@/data/webinar.json";

// Textos da página de inscrição da apresentação (home de brandpartner.team).
// Visual e componentes são os do Brazilian Conference; só o conteúdo muda.
export const webinar = {
  eyebrow: "Online e gratuita",
  title: "Descubra o Poder da Fototerapia",
  // Badges logo abaixo da headline.
  tags: ["Energia", "Desempenho físico", "Bem-estar", "100% natural"],
  subtitle: "Nesta apresentação você vai entender como os adesivos LifeWave X39® utilizam estímulos de luz, de forma não transdérmica, para ajudar o corpo a funcionar de maneira mais eficiente, sem drogas, sem estimulantes e sem ingestão de substâncias.",
  formTitle: "Inscreva-se no webinar",
  formText: "Preencha seus dados e escolha uma data e horário para participar da nossa próxima apresentação.",
  formFooter: "Apresentação online e gratuita",
  roomTitle: "Sua vaga está garantida",
  whatsappConsent: "Ao se inscrever, você recebe o link e os lembretes da apresentação pelo WhatsApp. Para parar, é só responder SAIR.",
  roomText: "Deixe esta página aberta: quando a apresentação começar, você entra na sala automaticamente.",
};

// API da inscrição (rotas do próprio brandpartner.team, que falam com o EverWebinar).
/** Links do painel lateral (os mesmos do menu do site, src/data/menu.json do brandpartner). */
export const menu = [
  { label: "Apresentação", href: "/" },
  { label: "Produtos", href: "/produtos" },
  { label: "Artigos", href: "/blog" },
];

export const API_HORARIOS = "/api/webinar/horarios";
export const API_INSCRICAO = "/api/webinar/inscricao";
/** O número tem WhatsApp? Só para o aviso embaixo do campo; nunca barra a inscrição. */
export const API_NUMERO = "/api/webinar/numero";
/** Cópia de cada inscrição, com a localização, na lista do banco do Brazilian Conference (Worker). */
export const API_LISTA_INSCRITOS =
  import.meta.env.PUBLIC_LISTA_INSCRITOS_URL || "https://brazilian-conference-leads.viniciussouza-on.workers.dev/apresentacao";
export const SALA_URL = "/sala-de-espera";
export const SALA_STORAGE = "bp_sala";

export type Horario = { id: string; inicio: string | null; rotulo: string };

export type Sala = {
  nome?: string;
  /** O código da pessoa desta inscrição (`pid`): a sala confere com o do link. */
  pid?: string;
  /** Id do inscrito no EverWebinar. */
  userId?: string;
  liveRoomUrl: string;
  replayRoomUrl?: string;
  inicio: string | null;
  rotulo?: string;
};

/** Duração da apresentação no EverWebinar: depois dela a sala de lá fecha, e a nossa oferece a gravação ou um novo horário. */
export const DURACAO_MS = duracaoMin * 60_000;

/** Fuso do aparelho no formato que o EverWebinar entende: -180 min → "GMT-3". */
export function fusoDoNavegador() {
  const min = -new Date().getTimezoneOffset();
  const abs = Math.abs(min);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `GMT${min < 0 ? "-" : "+"}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

/**
 * Data do horário no fuso do aparelho: "Sexta-feira, 16/10/26 às 11:00 pm" ("à 1:00 pm" à uma hora).
 * Sem instante calculado, o rótulo do EverWebinar.
 */
export function dataDoHorario(h: Horario) {
  if (!h.inicio) return h.rotulo;
  const d = new Date(h.inicio);
  const semana = d.toLocaleDateString("pt-BR", { weekday: "long" });
  const data = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${data} ${asHora(d)}`;
}

const relativo = new Intl.RelativeTimeFormat("pt-BR", { numeric: "always" });

/**
 * Quanto tempo a sessão que começou fica "Ao vivo" na página de inscrição: 1 minuto. Nesse minuto
 * ela continua escolhida (quem se inscreve entra nela, chegando um pouco depois); depois sai da
 * lista e o relógio passa para a seguinte. A API de horários segue a mesma margem.
 */
export const AO_VIVO_MS = 60_000;

const inicioMs = (h: Horario) => (h.inicio ? new Date(h.inicio).getTime() : NaN);

/** A sessão começou há menos de 1 minuto. */
export function estaAoVivo(h: Horario, agora = Date.now()) {
  const t = inicioMs(h);
  return agora >= t && agora < t + AO_VIVO_MS;
}

/** A sessão começou há 1 minuto ou mais: sai da lista. Sem instante calculado, nunca passa. */
export function jaPassou(h: Horario, agora = Date.now()) {
  return agora >= inicioMs(h) + AO_VIVO_MS;
}

/** "Começa em 11 minutos", "Começa em 13 horas", "Começa em 2 dias" (como o "Starts in…" do EverWebinar). */
export function quandoComeca(h: Horario, agora = Date.now()) {
  if (!h.inicio) return "";
  if (estaAoVivo(h, agora)) return "Ao vivo agora";
  const min = Math.round((new Date(h.inicio).getTime() - agora) / 60000);
  if (min <= 1) return "Começa agora";
  if (min < 60) return `Começa ${relativo.format(min, "minute")}`;
  const horas = Math.round(min / 60);
  if (horas < 48) return `Começa ${relativo.format(horas, "hour")}`;
  return `Começa ${relativo.format(Math.round(horas / 24), "day")}`;
}

/** Por quanto tempo a origem guardada vale (o código de quem divulgou). */
const ORIGEM_DIAS = 30;

/**
 * UTMs da URL de chegada (o código de quem divulgou vem no utm_source). A última que veio fica
 * guardada por 30 dias em `bp_origem`, no formato `{ v: {utm_*}, em: <ms> }`, o mesmo que as páginas
 * do site (blog, produtos) gravam. Chame ao abrir a página, e não só no envio: quem chega por um
 * link, passeia pelo site e volta para se inscrever sem a query não perde o código.
 */
export function origemAtual(): Record<string, string> {
  const q = new URLSearchParams(location.search);
  const daUrl: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const v = q.get(k);
    if (v) daUrl[k] = v.slice(0, 100);
  }
  // `?id=nome` também é origem (pedido do dono, 19/10/2026): links de indicação divulgados assim
  // (ex.: ?id=simone) contam como utm_source quando ele não vem.
  const id = q.get("id");
  if (!daUrl.utm_source && id) daUrl.utm_source = id.slice(0, 100);
  try {
    if (Object.keys(daUrl).length) {
      localStorage.setItem("bp_origem", JSON.stringify({ v: daUrl, em: Date.now() }));
      return daUrl;
    }
    const salvo = JSON.parse(localStorage.getItem("bp_origem") || "null");
    // Formato antigo (só o objeto, sem data): vale uma vez, como antes, e é regravado com data.
    if (salvo && !salvo.v && typeof salvo === "object") {
      localStorage.setItem("bp_origem", JSON.stringify({ v: salvo, em: Date.now() }));
      return salvo;
    }
    if (salvo?.v && Date.now() - Number(salvo.em) < ORIGEM_DIAS * 86_400_000) return salvo.v;
    localStorage.removeItem("bp_origem");
    return {};
  } catch {
    return daUrl;
  }
}

/** O formato do código da pessoa: 16 bytes aleatórios em base64url (gerado na inscrição). */
export const PID = /^[A-Za-z0-9_-]{22}$/;
const PID_STORAGE = "bp_pid";

/** O código da pessoa que veio NESTE link, sem olhar o guardado no aparelho. */
export function pidDoLink(): string | null {
  const v = new URLSearchParams(location.search).get("pid") ?? "";
  return PID.test(v) ? v : null;
}

/**
 * O CÓDIGO DA PESSOA (funil Brand Partner, 17/11/2026): o link identifica, o aparelho confirma. O `pid` da
 * URL vale e fica guardado neste aparelho (sobrescreve o que havia: um link pessoal manda); sem ele na
 * URL, vale o guardado. Chame ao abrir a página.
 */
export function pidAtual(): string | null {
  const daUrl = new URLSearchParams(location.search).get("pid") ?? "";
  try {
    if (PID.test(daUrl)) { localStorage.setItem(PID_STORAGE, daUrl); return daUrl; }
    const salvo = localStorage.getItem(PID_STORAGE) ?? "";
    return PID.test(salvo) ? salvo : null;
  } catch {
    return PID.test(daUrl) ? daUrl : null;
  }
}

/** Guarda o código da pessoa que a inscrição acabou de gerar. */
export function guardarPid(pid: unknown) {
  try { if (typeof pid === "string" && PID.test(pid)) localStorage.setItem(PID_STORAGE, pid); } catch { /* sem armazenamento */ }
}

/** Avisa um marco da pessoa no funil (a régua de lembretes usa); nunca atrapalha a navegação. */
export function marcar(marco: "entrou_sala" | "chegou_proximo_passo") {
  const pid = pidAtual();
  if (!pid) return;
  fetch("/api/marco", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pid, marco }) }).catch(() => {});
}

/**
 * O endereço com as UTMs da origem (`origemAtual`) e o código da pessoa (`pid`) na query, para quem
 * trouxe e quem é seguirem de página em página (cadastro → sala → sala do EverWebinar). Não troca o
 * que o endereço já traz.
 */
export function comOrigem(url: string): string {
  try {
    const u = new URL(url, location.href);
    const pid = pidAtual();
    if (pid && !u.searchParams.has("pid")) u.searchParams.set("pid", pid);
    for (const [k, v] of Object.entries(origemAtual())) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
    return u.origin === location.origin ? u.pathname + u.search + u.hash : u.toString();
  } catch {
    return url;
  }
}

/** Hora em 12h com am/pm, no fuso do aparelho: "11:00 pm", "3:30 am". */
export function horaAmPm(d: Date) {
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "am" : "pm"}`;
}

/** "às 11:00 am"; "à 1:00 pm" quando é 1 hora. */
export function asHora(d: Date) {
  return `${d.getHours() % 12 === 1 ? "à" : "às"} ${horaAmPm(d)}`;
}

/**
 * Nome do fuso do aparelho em português, o mesmo dos horários da lista: "Horário de Brasília",
 * "Horário do Amazonas", "Horário do Leste"… Sem suporte no navegador, "GMT-3".
 */
export function nomeDoFuso() {
  try {
    const nome = new Intl.DateTimeFormat("pt-BR", { timeZoneName: "longGeneric" })
      .formatToParts(new Date())
      .find((p) => p.type === "timeZoneName")?.value;
    if (nome) return nome.replace(/^Horário Padrão /, "Horário ");
  } catch {
    /* navegador antigo: cai no deslocamento */
  }
  return fusoDoNavegador();
}
