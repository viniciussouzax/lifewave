import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let sitemap;
try { sitemap = require('@astrojs/sitemap').default; } catch {}

let siteUrl = 'https://example.com';
try {
    const cfg = JSON.parse(readFileSync('src/data/siteConfig.json', 'utf-8'));
    if (cfg.url) {
        let raw = String(cfg.url).trim().replace(/\/$/, '');
        if (raw && !/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
        if (raw) siteUrl = raw;
    }
} catch {}

// Páginas de campanha por subdomínio: NOME.brandpartner.team/<caminho> mostra /NOME/<caminho> (a
// página em src/pages/NOME), sem trocar o endereço. Na Vercel os arquivos são servidos ANTES
// das rewrites do vercel.json, então lá a regra nunca valia para `/` (a home existe e ganhava).
// Por isso a rota entra no config.json do build, antes do `handle: filesystem`; o `check` faz o
// destino passar pelos arquivos de novo, e o que não existir cai no 404 de sempre.
// Ficam de fora os assets compartilhados (_astro…) e os hosts que não são páginas.
const HOST_DE_CAMPANHA = String.raw`(?<campanha>(?!(?:www|edge|lifewave)\.)[a-z0-9-]+)\.brandpartner\.team`;
// DOMÍNIOS PRÓPRIOS de campanha (pedido do dono, 18/10/2026): um domínio inteiro que mostra a página
// de uma campanha, como o subdomínio. `brazilianconference.com/<caminho>` = `/braziliancon/<caminho>`.
// Para um domínio novo: uma linha aqui, o domínio no projeto da Vercel e o DNS apontado para ela.
const DOMINIOS_PROPRIOS = {
    'brazilianconference.com': 'braziliancon',
};
const ASSETS_COMPARTILHADOS = String.raw`^/(?!api/|_astro/|_image|_server-islands/|favicon|robots\.txt|sitemap)(.*)$`;
const hostExato = (dominio) => '^' + dominio.replace(/\./g, '\\.') + '$';
const rotasDeCampanha = {
    name: 'rotas-de-campanha',
    hooks: {
        'astro:build:done': ({ dir }) => {
            const arquivo = '.vercel/output/config.json';
            if (!existsSync(arquivo)) return;
            const config = JSON.parse(readFileSync(arquivo, 'utf-8'));
            const dosDominios = Object.entries(DOMINIOS_PROPRIOS).map(([dominio, pagina]) => ({
                src: ASSETS_COMPARTILHADOS,
                has: [{ type: 'host', value: hostExato(dominio) }],
                dest: `/${pagina}/$1`,
                check: true,
            }));
            const nossas = new Set([HOST_DE_CAMPANHA, ...Object.keys(DOMINIOS_PROPRIOS).map(hostExato)]);
            config.routes = [
                {
                    src: ASSETS_COMPARTILHADOS,
                    has: [{ type: 'host', value: HOST_DE_CAMPANHA }],
                    dest: '/$campanha/$1',
                    check: true,
                },
                ...dosDominios,
                ...config.routes.filter((r) => !(r.has && r.has.some((h) => nossas.has(h.value)))),
            ];
            writeFileSync(arquivo, JSON.stringify(config, null, 2));
            listarPaginasDeCampanha(dir);
        },
    },
};

// A LISTA DAS PÁGINAS DE CAMPANHA (`/campanhas.json`), lida pelo postmaster no "Nova campanha" para
// sugerir as páginas que ainda não têm campanha, já com nome e endereço. Página nova de campanha:
// `src/pages/<nome>/index.astro` e o nome aqui.
const PAGINAS_DE_CAMPANHA = ['braziliancon'];
function listarPaginasDeCampanha(paginasProntas) {
    const destino = '.vercel/output/static';
    const host = new URL(siteUrl).hostname.replace(/^www\./, '');
    const entidades = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
    const paginas = PAGINAS_DE_CAMPANHA.map((nome) => {
        const html = readFileSync(new URL(`${nome}/index.html`, paginasProntas), 'utf-8');
        const titulo = (html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? nome).replace(/&(amp|lt|gt|quot|#39);/g, (e) => entidades[e]).trim();
        return { slug: nome, titulo, url: `https://${host}/${nome}/`, subdominio: `https://${nome}.${host}/` };
    });
    writeFileSync(`${destino}/campanhas.json`, JSON.stringify({ paginas }, null, 2));
}

// Fora do sitemap: páginas internas, os links rastreáveis (/eua, /ue, /br) e o evento, cujo endereço principal é brazilianconference.com.
const FORA_DO_SITEMAP = /\/(inscritos|sala-de-espera|braziliancon|eua|ue|br)(\/|$)/;

// Só no `npm run dev`: /og, a arte das imagens de compartilhamento que scripts/gerar-og.mjs fotografa.
const paginaDeImagens = {
    name: 'pagina-de-imagens',
    hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
            if (command === 'dev') injectRoute({ pattern: '/og', entrypoint: './src/components/og/og.astro' });
        },
    },
};

export default defineConfig({
    site: siteUrl,
    output: 'static',
    // 60 s: a inscrição soma o EverWebinar (até 12 s por chamada) e a sessão seguinte; o padrão podia cortar antes.
    adapter: vercel({ maxDuration: 60 }),
    integrations: [
        react(),
        ...(sitemap ? [sitemap({ filter: (pagina) => !FORA_DO_SITEMAP.test(pagina) })] : []),
        rotasDeCampanha,
        paginaDeImagens,
    ],
    vite: {
        plugins: [tailwindcss()],
        optimizeDeps: {
            include: ['marked'],
        },
    },
});
