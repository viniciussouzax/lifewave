// IMAGENS DE COMPARTILHAMENTO: fotografa /og (1200x630) e grava os JPG em <saída> (a pasta
// public/og do site). Para as páginas do site, a headline é o H1 da página NO AR, lido na hora: rode de
// novo quando um título mudar ou uma página nova surgir. As de paginas/ valem para a página do mesmo
// endereço (BaseLayout.astro do site: /categoria/bem-estar/ → paginas/categoria-bem-estar.jpg).
// Uso: PLAYWRIGHT_PATH=<pasta do playwright> node scripts/gerar-og.mjs public/og [endereço do /og]
// Com o site de pé (npm run dev).
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");

const saida = process.argv[2];
const og = process.argv[3] ?? "http://localhost:4321/og";
const SITE = "https://brandpartner.team";
// Páginas do site com arte própria (os posts usam a capa; o resto usa a da home).
const PAGINAS = ["/blog/", "/sobre/", "/quem-somos/", "/produtos/", "/servicos/", "/termos/", "/privacidade/"];

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

// As categorias saem da página do blog (os links /categoria/…), para as novas entrarem sozinhas.
await page.goto(`${SITE}/blog/`, { waitUntil: "load" });
const categorias = await page.$$eval('a[href^="/categoria/"]', (as) => [...new Set(as.map((a) => new URL(a.href).pathname.replace(/\/?$/, "/")))]);

const trabalhos = [
  { arquivo: "brazilian-conference.jpg", url: `${og}?p=conference` },
  { arquivo: "apresentacao.jpg", url: `${og}?p=webinar` },
];
for (const caminho of [...PAGINAS, ...categorias]) {
  await page.goto(SITE + caminho, { waitUntil: "load" });
  const h1 = (await page.locator("h1").first().textContent())?.replace(/\s+/g, " ").trim();
  if (!h1) { console.warn("sem H1, fica com a da home:", caminho); continue; }
  const nome = caminho.split("/").filter(Boolean).join("-");
  const endereco = `brandpartner.team${caminho.replace(/\/$/, "")}`;
  trabalhos.push({ arquivo: `paginas/${nome}.jpg`, url: `${og}?p=pagina&titulo=${encodeURIComponent(h1)}&endereco=${encodeURIComponent(endereco)}` });
}

for (const { arquivo, url } of trabalhos) {
  await page.goto(url);
  await page.waitForSelector("[data-og] h1");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  // O fundo é animado: espera assentar antes da foto.
  await page.waitForTimeout(1500);
  const destino = path.join(saida, arquivo);
  mkdirSync(path.dirname(destino), { recursive: true });
  await page.screenshot({ path: destino, type: "jpeg", quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log("gravada", arquivo);
}
await browser.close();
