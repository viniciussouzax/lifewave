/**
 * api/webinar/numero.ts: o número digitado no formulário tem WhatsApp? Só para o aviso embaixo do campo: a
 * inscrição nunca é barrada por isso. Sem resposta do postmaster, `existe` vem null e nada aparece.
 *
 * POST /api/webinar/numero (JSON)  { telefone: "+5511…" }  →  { ok, existe: true | false | null }
 */
import type { APIRoute } from 'astro';
import { numeroTemWhatsapp } from '../../../lib/postmaster';

export const prerender = false;

// shortcut: in-memory, vale por instância da função; se virar alvo de varredura de números, contar no postmaster.
const LIMITE = 15;
const JANELA_MS = 10 * 60 * 1000;
const tentativas = new Map<string, { n: number; ate: number }>();
function dentroDoLimite(ip: string): boolean {
    const agora = Date.now();
    const t = tentativas.get(ip);
    if (!t || agora > t.ate) { tentativas.set(ip, { n: 1, ate: agora + JANELA_MS }); return true; }
    t.n++;
    return t.n <= LIMITE;
}

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, clientAddress }) => {
    const ip = (request.headers.get('x-forwarded-for')?.split(',')[0] || request.headers.get('x-real-ip') || clientAddress || '').trim() || 'sem-ip';
    if (!dentroDoLimite(ip)) return json({ ok: false, existe: null }, 429);
    let telefone = '';
    try {
        const txt = await request.text();
        if (txt.length > 256) return json({ ok: false, existe: null }, 413);
        telefone = String(JSON.parse(txt)?.telefone ?? '');
    } catch {
        return json({ ok: false, existe: null }, 400);
    }
    if (!/^\+\d{8,15}$/.test(telefone)) return json({ ok: false, existe: null }, 400);
    return json({ ok: true, existe: await numeroTemWhatsapp(telefone) });
};
