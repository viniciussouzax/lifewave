// Turnstile (Cloudflare), modo gerenciado: um comprovante de que quem envia o formulário é um navegador
// de verdade. Para quase todos é invisível; quando o Turnstile desconfia, mostra a caixinha "não sou
// robô" na área que o formulário reservou (acima do botão), em vez de recusar calado. O servidor (a
// API do site e o worker da Brazilian Conference) confere; cada comprovante vale uma vez.
const SITEKEY: string = import.meta.env.PUBLIC_TURNSTILE_SITEKEY ?? "0x4AAAAAAFZCVKzfEpSdjFBj";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: Turnstile }
}

let carregando: Promise<void> | null = null;

/** Carrega o script uma vez; chame ao abrir a página para o envio não esperar por ele. */
export function prepararTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  carregando ??= new Promise<void>((ok, falha) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => { carregando = null; falha(new Error("turnstile indisponível")); };
    document.head.appendChild(s);
  });
  return carregando;
}

// Comprovante gerado na chegada, para o clique em "Cadastrar" não esperar pelo Turnstile (eram até 8 s
// de "enviando"). Vale 5 min no Turnstile; aqui, 4 min, com folga. Cada comprovante vale um envio só.
let adiantado: { token: string; em: number } | null = null;
let adiantando: Promise<void> | null = null;
const VALIDADE_MS = 240_000;

/**
 * Gera um comprovante já na chegada, fora da tela. Se o Turnstile pedir a caixinha "não sou robô",
 * desiste: o envio gera o comprovante de novo, com a caixinha acima do botão.
 */
export function adiantarComprovante(): void {
  adiantando ??= gerar(null, true).then((token) => {
    if (token) adiantado = { token, em: Date.now() };
  }).finally(() => { adiantando = null; });
}

/**
 * Um comprovante: o adiantado, se ainda vale, ou um novo. `area`: onde a caixinha aparece se o
 * Turnstile pedir confirmação (sem ela, fora da tela). Sem o serviço (bloqueado, fora do ar, 8 s sem
 * resposta), devolve "": o servidor decide. Quando a caixinha aparece, a pessoa tem até 2 min para marcar.
 */
export async function comprovanteTurnstile(area?: HTMLElement | null): Promise<string> {
  if (adiantando) await adiantando;
  const pronto = adiantado;
  adiantado = null;
  if (pronto && Date.now() - pronto.em < VALIDADE_MS) return pronto.token;
  return gerar(area, false);
}

/**
 * Para o cadastro do webinar, que NUNCA bloqueia (dono, 18/11/2026): o comprovante adiantado se já estiver
 * pronto, ou o que ficar pronto em `ateMs`; senão "" na hora (o servidor inscreve e anota "sem"). Nada de
 * caixinha: a Cloudflare chegou a levar 13 s para decidir, e a pessoa não espera por ela. Já deixa outro
 * comprovante a caminho, para um segundo envio.
 */
export async function comprovanteRapido(ateMs = 2500): Promise<string> {
  if (adiantando) await Promise.race([adiantando, new Promise((ok) => setTimeout(ok, ateMs))]);
  const pronto = adiantado;
  adiantado = null;
  adiantarComprovante();
  return pronto && Date.now() - pronto.em < VALIDADE_MS ? pronto.token : "";
}

async function gerar(area: HTMLElement | null | undefined, semCaixinha: boolean): Promise<string> {
  try {
    await prepararTurnstile();
    const ts = window.turnstile;
    if (!ts) return "";
    return await new Promise<string>((ok) => {
      // Na área do formulário (a caixinha aparece ali se for preciso) ou, sem ela, fora da tela.
      const caixa = document.createElement("div");
      if (area) area.appendChild(caixa);
      else {
        caixa.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden";
        document.body.appendChild(caixa);
      }
      let id = "";
      let feito = false;
      const fim = (token: string) => {
        if (feito) return;
        feito = true;
        clearTimeout(limite);
        try { if (id) ts.remove(id); } catch { /* já removido */ }
        caixa.remove();
        ok(token);
      };
      // O adiantado roda fora da tela, sem ninguém esperando: tem 30 s (a Cloudflare chegou a levar 13 s
      // para decidir, 18/11/2026). O da hora do envio, 8 s.
      let limite = setTimeout(() => fim(""), semCaixinha ? 30_000 : 8000);
      id = ts.render(caixa, {
        sitekey: SITEKEY,
        appearance: "interaction-only",
        // A caixinha apareceu: dá tempo para a pessoa marcar.
        "before-interactive-callback": () => {
          if (semCaixinha) return fim("");
          clearTimeout(limite);
          limite = setTimeout(() => fim(""), 120_000);
        },
        callback: (token: string) => fim(token),
        "error-callback": () => fim(""),
        "expired-callback": () => fim(""),
      });
    });
  } catch {
    return "";
  }
}
