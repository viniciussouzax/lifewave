// Recebe as inscrições do formulário da página Brazilian Conference e grava na tabela
// leads do D1 (banco brazilian-conference). Só aceita POST vindo das origens do site.
// A LISTA da conferência mora no Post Master desde 21/10/2026 (base única): aqui a tabela `leads`
// é só a fila do que ainda não chegou lá (ver `entregar`). O texto abaixo vale para a apresentação.
// GET /inscritos devolve a lista para a página /inscritos, só com a chave do link secreto
// (enviada no header Authorization: Bearer <chave>). Cada campanha tem a sua chave:
// LEADS_KEY_CONFERENCIA abre só esta lista e LEADS_KEY_APRESENTACAO só a da apresentação.
// Enquanto a chave própria não existir, vale a antiga LEADS_KEY (que abria as duas).
// DELETE /inscritos/<id> apaga uma inscrição (um teste, por exemplo; pedido do dono, 21/10/2026): a
// mesma chave da lista e o corpo {"confirmacao":"DELETAR"}, que a página pede para a pessoa escrever.
//
// Apresentação online (home de brandpartner.team), no mesmo banco, tabela apresentacao_inscritos:
//   POST /apresentacao            grava a inscrição, já aceita pelo EverWebinar, com a localização
//                                 do aparelho (vem da página) e a do IP (request.cf, da Cloudflare)
//   GET  /apresentacao/inscritos  lista para a página brandpartner.team/inscritos (LEADS_KEY_APRESENTACAO)
//
// Cada inscrição da conferência também vai ao postmaster (o painel de Campanhas), como campanha
// "braziliancon", com o código do link no utm_source. Só com os dois secrets POSTMASTER_WEBHOOK_URL
// (o endereço do webhook do projeto, como o postmaster mostra) e POSTMASTER_WEBHOOK_SECRET (pmw_…);
// sem eles não faz nada. Vai depois da resposta (waitUntil): nunca atrasa nem derruba a inscrição.
const CAMPANHA_NO_POSTMASTER = "braziliancon";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

// Turnstile (Cloudflare): o formulário da conferência manda um comprovante de navegador de verdade.
// Só confere com o secret TURNSTILE_SECRET (é assim que a proteção é ligada). Sem comprovante, ou
// recusado: 403. Se a Cloudflare não responder: passa (uma falha dela não barra gente de verdade).
async function conferirTurnstile(env, token, ip) {
  const segredo = String(env.TURNSTILE_SECRET ?? "").trim();
  if (!segredo) return { ok: true };
  const t = typeof token === "string" ? token.trim() : "";
  if (!t || t.length > 2048) return { ok: false, motivo: "sem comprovante" };
  const corpo = new URLSearchParams({ secret: segredo, response: t });
  if (ip) corpo.set("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: corpo, signal: AbortSignal.timeout(4000) });
    if (!r.ok) { console.error(`[turnstile] a Cloudflare respondeu ${r.status}: liberado sem conferir`); return { ok: true }; }
    const d = await r.json();
    return d.success ? { ok: true } : { ok: false, motivo: (d["error-codes"] ?? []).join(",") || "recusado" };
  } catch (e) {
    console.error("[turnstile] a Cloudflare não respondeu: liberado sem conferir:", e.message);
    return { ok: true };
  }
}

async function avisarPostmaster(env, lead) {
  const url = String(env.POSTMASTER_WEBHOOK_URL ?? "").trim().replace(/\/+$/, "");
  const segredo = String(env.POSTMASTER_WEBHOOK_SECRET ?? "").trim();
  if (!url || !segredo || !url.startsWith("https://")) return false;
  const [primeiro, ...resto] = lead.nome.split(/\s+/);
  const corpo = {
    email: lead.email, first_name: primeiro ?? "", last_name: resto.join(" "), phone: lead.telefone,
    campanha: CAMPANHA_NO_POSTMASTER, site: "braziliancon.brandpartner.team",
  };
  for (const k of UTM) {
    const v = clean(lead.utm?.[k], 100);
    if (v) corpo[k] = v;
  }
  try {
    const r = await fetch(`${url}/inscricao`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${segredo}` },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) console.error(`[postmaster] inscrição recusada: ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.ok;
  } catch (e) {
    console.error("[postmaster] inscrição não avisada:", e.message);
    return false;
  }
}

/**
 * BASE ÚNICA NO POST MASTER (pedido do dono, 21/10/2026): a tabela `leads` deixou de ser uma lista;
 * é só a FILA do que ainda não chegou ao Post Master. A inscrição entra na fila, vai ao Post Master
 * e sai da fila quando ele confirma. Se o Post Master estiver fora, fica e o cron reenvia.
 */
async function entregar(env, linha) {
  const lead = { nome: linha.nome, email: linha.email, telefone: linha.telefone, utm: JSON.parse(linha.utm_json || "{}") };
  if (!(await avisarPostmaster(env, lead))) {
    await env.DB.prepare("UPDATE leads SET tentativas = tentativas + 1 WHERE id = ?").bind(linha.id).run().catch(() => {});
    return false;
  }
  await env.DB.prepare("DELETE FROM leads WHERE id = ?").bind(linha.id).run();
  return true;
}

/** O cron: reenvia o que ficou na fila há mais de 1 minuto (o que acabou de entrar ainda está sendo entregue). */
async function reenviarFila(env) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM leads WHERE criado_em < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 minute') ORDER BY criado_em LIMIT 50",
  ).all();
  let entregues = 0;
  for (const linha of results) if (await entregar(env, linha)) entregues++;
  if (results.length) console.log(`[fila] ${entregues} de ${results.length} inscrições entregues ao Post Master`);
}
const ALLOWED_ORIGINS = [
  /^https:\/\/braziliancon\.brandpartner\.team$/,
  /^https:\/\/(www\.)?brazilianconference\.com$/,
  /^https:\/\/(www\.)?brandpartner\.team$/,
  /^https:\/\/brazilian-conference(-[a-z0-9-]+)?\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
];

function corsHeaders(origin) {
  const allowed = origin && ALLOWED_ORIGINS.some((re) => re.test(origin));
  return allowed
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        Vary: "Origin",
      }
    : {};
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

// Compara a chave sem sair cedo no primeiro caractere diferente.
function sameKey(given, expected) {
  if (!expected || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

// A chave própria da campanha; sem ela, a antiga compartilhada.
function chaveCerta(request, expected) {
  const given = (request.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  return sameKey(given, expected);
}



const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const cleanOrNull = (value, max) => clean(value, max) || null;
const numberOrNull = (value) => (Number.isFinite(Number(value)) && value !== null && value !== "" ? Number(value) : null);

const COLUNAS_APRESENTACAO = [
  "id", "nome", "email", "telefone", "horario_id", "sessao_inicio", "sessao_local",
  "fuso_aparelho", "fuso_gmt", "fuso_nome", "idioma",
  "ip_pais", "ip_estado", "ip_estado_codigo", "ip_cidade", "ip_cep", "ip_latitude", "ip_longitude",
  "ip_fuso", "ip_continente", "ip_provedor",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "pagina",
  "everwebinar_user_id", "sala_url", "replay_url", "criado_em",
];

async function listApresentacao(request, env, cors) {
  if (!chaveCerta(request, env.LEADS_KEY_APRESENTACAO || env.LEADS_KEY)) return json({ ok: false, error: "chave" }, 401, cors);
  const { results } = await env.DB.prepare(
    `SELECT ${COLUNAS_APRESENTACAO.join(", ")} FROM apresentacao_inscritos ORDER BY criado_em DESC`,
  ).all();
  return json({ ok: true, inscritos: results }, 200, { ...cors, "Cache-Control": "no-store" });
}

async function saveApresentacao(request, env, cors) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: "json" }, 400, cors);
  }

  const nome = clean(data.nome, 120);
  const email = clean(data.email, 200).toLowerCase();
  const telefone = clean(data.telefone, 30);
  if (nome.split(/\s+/).length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !/^\+\d{7,15}$/.test(telefone)) {
    return json({ ok: false, error: "dados" }, 422, cors);
  }

  // Localização pelo IP, calculada pela Cloudflare (a pessoa não consegue alterar).
  const cf = request.cf ?? {};
  const origem = data.origem && typeof data.origem === "object" ? data.origem : {};
  const valores = {
    nome, email, telefone,
    horario_id: cleanOrNull(data.horario_id, 60),
    sessao_inicio: cleanOrNull(data.sessao_inicio, 40),
    sessao_local: cleanOrNull(data.sessao_local, 80),
    fuso_aparelho: cleanOrNull(data.fuso_aparelho, 60),
    fuso_gmt: cleanOrNull(data.fuso_gmt, 12),
    fuso_nome: cleanOrNull(data.fuso_nome, 80),
    idioma: cleanOrNull(data.idioma, 20),
    ip_pais: cleanOrNull(cf.country, 2),
    ip_estado: cleanOrNull(cf.region, 80),
    ip_estado_codigo: cleanOrNull(cf.regionCode, 10),
    ip_cidade: cleanOrNull(cf.city, 80),
    ip_cep: cleanOrNull(cf.postalCode, 20),
    ip_latitude: numberOrNull(cf.latitude),
    ip_longitude: numberOrNull(cf.longitude),
    ip_fuso: cleanOrNull(cf.timezone, 60),
    ip_continente: cleanOrNull(cf.continent, 2),
    ip_provedor: cleanOrNull(cf.asOrganization, 120),
    utm_source: cleanOrNull(origem.utm_source, 100),
    utm_medium: cleanOrNull(origem.utm_medium, 100),
    utm_campaign: cleanOrNull(origem.utm_campaign, 100),
    utm_content: cleanOrNull(origem.utm_content, 100),
    utm_term: cleanOrNull(origem.utm_term, 100),
    referrer: cleanOrNull(data.referrer, 300),
    pagina: cleanOrNull(data.pagina, 300),
    everwebinar_user_id: cleanOrNull(data.everwebinar_user_id, 40),
    sala_url: /^https:\/\//.test(clean(data.sala_url, 1000)) ? clean(data.sala_url, 1000) : null,
    replay_url: /^https:\/\//.test(clean(data.replay_url, 1000)) ? clean(data.replay_url, 1000) : null,
    user_agent: cleanOrNull(request.headers.get("User-Agent"), 300),
  };
  const colunas = Object.keys(valores);
  await env.DB.prepare(
    `INSERT INTO apresentacao_inscritos (${colunas.join(", ")}) VALUES (${colunas.map(() => "?").join(", ")})`,
  )
    .bind(...colunas.map((c) => valores[c]))
    .run();

  return json({ ok: true }, 201, cors);
}

export default {
  async scheduled(_evento, env, ctx) {
    ctx.waitUntil(reenviarFila(env));
  },
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin);

    const { pathname } = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method === "GET" && pathname === "/apresentacao/inscritos") {
      if (!cors["Access-Control-Allow-Origin"]) return json({ ok: false, error: "origin" }, 403, cors);
      return listApresentacao(request, env, cors);
    }
    if (request.method === "POST" && pathname === "/apresentacao") {
      if (!cors["Access-Control-Allow-Origin"]) return json({ ok: false, error: "origin" }, 403, cors);
      return saveApresentacao(request, env, cors);
    }
    if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, cors);
    if (!cors["Access-Control-Allow-Origin"]) return json({ ok: false, error: "origin" }, 403, cors);

    let data;
    try {
      data = await request.json();
    } catch {
      return json({ ok: false, error: "json" }, 400, cors);
    }
    if (!data || typeof data !== "object") return json({ ok: false, error: "json" }, 400, cors);

    const nome = clean(data.nome, 120);
    const email = clean(data.email, 200).toLowerCase();
    const telefone = clean(data.telefone, 30);
    const origem = clean(data.origem, 60) || null;
    const convidadoPor = clean(data.convidado_por, 120) || null;

    if (nome.split(/\s+/).length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !/^\+\d{7,15}$/.test(telefone)) {
      return json({ ok: false, error: "dados" }, 422, cors);
    }

    const humano = await conferirTurnstile(env, data.turnstile, request.headers.get("CF-Connecting-IP"));
    if (!humano.ok) {
      console.warn(`[turnstile] inscrição recusada: ${humano.motivo}`);
      return json({ ok: false, error: "verificacao" }, 403, cors);
    }

    const utm = data.utm && typeof data.utm === "object" ? data.utm : {};
    const quemTrouxe = cleanOrNull(utm.utm_source, 100);

    const utmLimpo = {};
    for (const k of UTM) { const v = clean(utm[k], 100); if (v) utmLimpo[k] = v; }

    // Entra na fila e vai ao Post Master (a base única); sai da fila quando ele confirma.
    // Falha do banco: responde com CORS (o formulário lê o erro e tenta de novo), nunca um 500 cru.
    let linha;
    try {
      linha = await env.DB.prepare(
        "INSERT INTO leads (nome, email, telefone, origem, convidado_por, utm_source, utm_json, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *",
      )
        .bind(nome, email, telefone, origem, convidadoPor, quemTrouxe, JSON.stringify(utmLimpo), clean(request.headers.get("User-Agent"), 300) || null)
        .first();
    } catch (e) {
      console.error("[leads] gravação falhou:", e.message);
      return json({ ok: false, error: "gravacao" }, 500, cors);
    }
    if (linha) ctx?.waitUntil?.(entregar(env, linha));

    return json({ ok: true }, 201, cors);
  },
};
