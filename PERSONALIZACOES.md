# PERSONALIZAÇÕES — Lifewave (sobre o scaffold MSIA/CNX)

> Catálogo de tudo que foi customizado a partir do template base, com **arquivos**,
> **decisões de design** e **como reaplicar**. Serve como spec para outra IA/dev
> reproduzir a mesma personalização num template limpo.
> Fonte da verdade sempre é o código; este doc é o mapa. Última atualização: 2026-12-13.
>
> **Convenção de escrita:** não usar travessão (—) no conteúdo público do site.

---

## 0. Visão geral

Site de um **Brand Partner LifeWave**: funil de captação para apresentação online
(EverWebinar) + blog/artigos de apoio + catálogo de produtos + página do Brazilian Conference.
Um projeto só: Astro 5 static + Vercel, React 19 (admin, apresentação e evento), Tailwind 4, npm.

---

## 1. Sistema de design (base de tudo) — `src/styles/global.css`

**Tokens de cor** (em `:root`, tripla RGB usada via `rgb(var(--c-x) / <alpha>)`):

| Token | Hex | Uso |
|---|---|---|
| `--c-bg` | `#FAF8F4` | fundo geral (off-white quente) |
| `--c-primary` / `--c-ink` | `#194F90` | **azul da marca** — títulos, botões |
| `--c-ink-muted` | `#373F41` | corpo / texto secundário |
| `--c-ink-faint` | `#7E8D96` | labels / helper / meta |
| `--c-border` / `--c-rule` / `--c-link` | `#5EB3E4` | bordas, divisores, links |
| `--c-primary-soft` | `#ECF5FA` | **fundo de cards e CTAs** |

**Tipografia (hierarquia — REGRA IMPORTANTE):** definida por tag em `global.css`,
NÃO por classe. O combo é escolhido em `siteConfig.theme.font = "montserrat"`
(ver `FONT_MAP` em `BaseLayout.astro`):
- `h1`, `h2` → **Montserrat** (`--font-display`), tamanhos `--fs-hero` / `--fs-section`.
- `h3`, `h4` → **Geist** (`--font-body`) — títulos pequenos / UI.
- corpo → Geist.
- **Gotcha:** essas regras de `h1/h2/h3` vencem as classes
  `text-*` do Tailwind. Para mudar tamanho de título use a
  **tag semântica certa** (h1/h2/h3) — não force com `text-xl` etc.; se precisar
  mesmo, use `!important` (`!text-white` em fundo escuro, p.ex.).

**Botões:** `.btn` = pílula (`border-radius: 9999px`), sem underline, `font-weight:600`.
Cores de link (`#5EB3E4`) ≠ cor de botão (`#194F90` sólido + texto branco).

Onde a marca é aplicada em runtime: `siteConfig.theme.primary` sobrescreve
`--c-primary` no `BaseLayout` (mudar cor da marca = mudar 1 valor no admin).

---

## 2. Home / Landing da apresentação
Páginas: `src/pages/index.astro` (home), `sala-de-espera.astro`, `inscritos.astro` e `braziliancon/` (o evento:
`index`, `ads` e `inscritos`). Todas usam `src/layouts/PaginaLayout.astro` (tela cheia, sem o cabeçalho e o rodapé do blog).

- **Componentes (React + shadcn):** `src/components/apresentacao/` (hero, formulário, contagem, sala; textos em
  `data.ts`), `src/components/braziliancon/` (seções do evento; textos em `data.ts`) e `src/components/ui/` (botão, campo,
  telefone com país/DDI, fundo Prism). Mudar o texto ou o visual é editar aqui e publicar: não há cópia nem build separado.
- **Estilos:** `src/styles/paginas.css` (tokens do shadcn e tema `.bc-theme`) vale só para estas páginas. O resto do site
  usa `global.css`; o painel, `admin.css`. Não importe dois deles na mesma página.
- **Imagens em `.tsx`:** importe com `?url` (sem isso o Astro devolve um objeto, e não o endereço).
- **Endereços do evento:** `brazilianconference.com` e `braziliancon.brandpartner.team` abrem `/braziliancon/` (regra em
  `astro.config.mjs`). Página de campanha nova: `src/pages/<nome>/index.astro` e o nome em `PAGINAS_DE_CAMPANHA`.
- **Lista de inscritos:** Worker da Cloudflare em `workers/lista-inscritos/` (publicado à parte, com `npx wrangler deploy`).
- **Imagens de compartilhamento:** com `npm run dev`, `node scripts/gerar-og.mjs public/og` fotografa a rota `/og` (só existe no dev).
- **Dev:** `EVERWEBINAR_FAKE=1 npm run dev` (porta 4321).

**API e regras da inscrição:**
- Rotas da API: `/api/webinar/horarios` e `/api/webinar/inscricao` (`src/lib/everwebinar.ts`), chave em
  `EVERWEBINAR_API_KEY` (Vercel). `src/data/webinar.json`: `webinarId` (2 = português) e `camposOrigem`
  (em qual campo personalizado do webinar vai cada UTM: `{ "ref": "utm_source" }` manda o `utm_source`,
  o código dos links do postmaster, no campo `ref`; o campo precisa existir no EverWebinar com esse rótulo exato).
- EverWebinar simulado para dev (`EVERWEBINAR_FAKE=1`, `everwebinarFake.ts`).
- **A inscrição não bloqueia, não duplica e deixa registro (18/11/2026):** o Turnstile só é anotado (o formulário espera no
  máximo 2,5 s pelo comprovante adiantado; a Cloudflare chegou a levar 13 s); o mesmo e-mail no mesmo horário em 30 min
  recebe a mesma resposta (o mesmo pid e a mesma sala), e envios simultâneos esperam o primeiro; limite de 20 envios
  válidos por IP em 10 min. Cada envio vai ao postmaster (`/tentativa`, tabela `tentativa_inscricao`, o e-mail só como hash)
  e ao log numa linha `[inscricao] <resultado> etapa=… turnstile=… ms=…`. Funções com `maxDuration: 60`.
- Os botões `.wj-embed-button` dos artigos levam para `/#inscricao`.
- `ApresentacaoLanding.astro` (landing antiga com o embed) ficou só para reverter.

**A origem segue de página em página (16/11/2026):** a utm de quem trouxe vai do cadastro para `/sala?utm_source=…`
e da sala para o link individual do EverWebinar (`comOrigem`, em `apresentacao/data.ts`). O botão de oferta do
EverWebinar repassa a query até o `/next-step`. A inscrição também guarda o contato no navegador (`bp_contato`) para
o formulário do `/next-step` vir preenchido; nunca vai por URL.

**A sala depois da sessão (13/12/2026):** 25 min depois do início (`duracaoMin` em `src/data/webinar.json`, a duração real do vídeo no EverWebinar), `/sala-de-espera` troca a entrada por duas opções: **Ver a
gravação** (só se o link pessoal do EverWebinar abre; `/api/pessoa` confere, porque com a reprise desligada ele cai em
`/expired/`) e **Escolher novo horário** (`/?remarcar=1#inscricao`, com os dados já preenchidos se o aparelho os tem).
O código (`pid`) do link manda: uma inscrição guardada no aparelho com outro código, ou sem código, é ignorada.

### 2b. Próximo passo (CTA final do webinar) — `public/next-step/` (16/11/2026)
Página estática. Fluxo: **continente → país → objetivo** (Brand Partner,
consumidor com assinatura, compra avulsa). Tudo configurável no bloco `CFG` no topo do script.
- **Quem trouxe:** `utm_source`/`ref` da URL; sem eles, a origem guardada no navegador (`bp_origem`, 30 dias).
  `/api/next-step/indicacao` pergunta ao postmaster (`<webhook>/indicacao`) o nome do canal na LifeWave
  (`lifewave.com/<nome>`); sem canal com link, vale `CFG.admin` (`wellnesspatchesoficial`).
- **País com entrega da LifeWave** (`CFG.paises`, só a lista oficial de mercados): vai ao link de quem trouxe,
  `…/enrollment/enrollerselection` (Brand Partner e assinatura) ou `…/store/product/39000.009.009` (compra avulsa),
  passando por **`/next-step/cadastro/`**: código de confirmação do rastreio de vendas do EverWebinar (preço 1.00;
  "comprou" = clicou na oferta e abriu o link), aviso ao postmaster (`/api/next-step/registro` →
  `<webhook>/proximo-passo`, acao `link`) e redirecionamento só para `https://lifewave.com`.
- **País sem entrega** (ou "Outro país"): formulário (`/api/next-step/lead`): contato; na compra avulsa também o
  endereço no padrão de checkout (rua e número, complemento, cidade, estado, código postal, país) e a quantidade.
  Vai ao postmaster como inscrição da campanha `next-step` e em `<webhook>/proximo-passo` (acao `formulario`), que
  grava cifrado e avisa quem trouxe no sino.
- **Rastreio do EverWebinar:** `/next-step` carrega `event.webinarjam.com/t/sale/cookie.js` (guarda `wj_user`,
  `wj_product_id`, `wj_l` num cookie do domínio por 48 h); o código de confirmação fica só na passagem (uma página,
  um código).
- Imagens: bandeiras em `flags/` (country-flag-icons, MIT, licença junto) e contornos dos continentes em
  `continentes/` (Natural Earth 110m, domínio público).

Histórico da landing anterior (ApresentacaoLanding):
- Home **deixou de ser** o `LocalHome` e virou uma **landing** (hero em 2 colunas).
- **Hero:** fundo `#194F90` (azul), texto branco. Coluna esquerda = eyebrow com
  data da próxima sessão (preenchida por JS) + `h1` (Montserrat) + subtítulo +
  5 bullets com check branco em círculo. Coluna direita (`grid-cols-[1fr_440px]`,
  `items-start`) = card `#ECF5FA` com título (h3), vídeo YouTube (facade lite) e o
  **formulário do WebinarJam** (embed-form, hash `ykzwy0b7`).
- `BaseLayout` recebe `hideTopBars` e `flushFooter` (só a home usa) → sem barras de
  topo e footer colado (margin 0).
- **WebinarJam embed-form** centralizado (`.wj-embed-wrapper { margin: auto }`),
  porque ele renderiza ~500px fixos.
- SEO: title/description específicos da landing em `index.astro`.

## 3. Página do artigo — `src/pages/[slug].astro`
(Muitas mudanças; é o arquivo mais customizado.)

- **Sem hero**; header limpo: `h1` → descrição → linha meta (`categoria · data ·
  leitura · por Lifewave Team`). Autor sempre "Lifewave Team".
- Conteúdo (intro→FAQ) preservado; imagens `[[video:URL]]` via shortcodes.
- **FAQ vira accordion** via script `is:inline` (JS puro) que converte
  `<p><strong>Pergunta</strong> resposta</p>` (e `<hN>`) em `<details>`. Robusto:
  reconhece "Perguntas/Dúvidas frequentes/comuns/FAQ" e tem fallback. CSS em
  `<style is:global>` (elementos criados em runtime).
- **3 perguntas fixas de FAQ** (fototerapia LifeWave) sempre no fim de toda matéria.
- **Aviso legal** padrão após a FAQ.
- **CTAs de apresentação** (ligadas ao WebinarJam, botão-modal `wj-embed-button`,
  hash `ykzwy0b7`, `formTemplate=8`):
  - CTA webinar pós-FAQ, banner lateral fixo (sticky, desktop), e **CTA inline**
    distribuída a cada N `<h2>` (via script, como banner de ad controlado).
  - Chamada fixa, sem contador (o countdown foi removido).
- Banner lateral tem vídeo (facade) e, no mobile, o vídeo migra para a CTA pós-FAQ.
- **Removido** o bloco de compartilhar nas redes sociais.

## 4. Blog / listagem — `src/pages/blog/index.astro`, `categoria/[slug].astro`, `search.astro`, `src/components/ui/PostCard.astro`
- Cards viraram **lista** (data + título, sem placeholder colorido). Imagem só se
  houver capa.
- **Removidas as cores de categoria** em todo o site.
- Removido o rótulo "arquivo" e reduzida a headline da `/blog`.

## 5. Footer — `src/components/layout/Footer.astro`
- Redesenho multi-coluna inspirado no LifeWave oficial: fundo de **bolhas**
  (`/assets/footer-background.svg`, responsivo 100%/180%/280%), ícones sociais
  **circulares** com **Simple Icons** (ver `src/lib/brandIcons.ts`), barra inferior
  azul com links legais e copyright em inglês.
- **Descrição** (abaixo da logo) em azul `#194F90`, texto de Brand Partner.
- **Tópicos** = 3 links fixos: Comece aqui / Bem-estar / Tecnologia.
- Logo adicionada; prop `flush` remove o `mt-24` na home.

## 6. Nav / Header — `src/components/layout/Header.astro`
- Estilo oficial: fundo claro/branco, texto azul, **borderline** no topo e base da
  nav; nav + avisos **estáticos** (não sticky).
- Botão **WhatsApp** aponta para o grupo:
  `https://chat.whatsapp.com/CnhqkF4S9fg2H2hqe3G81B` (fixo em `waUrl`).
- **Correção crítica:** o menu mobile e a busca quebravam porque o `<script
  is:inline>` tinha TypeScript (`as HTMLElement`) — `is:inline` vai cru, sem strip
  de TS. Removido o cast. (Ver `astro-isinline-no-typescript` nas memórias.)
- Logo via `siteConfig.logo` (`/logo.png`, `logoHeight` no config).

## 7. Barras de topo (acima da nav) — `src/layouts/BaseLayout.astro`
- Duas faixas: **aviso escuro** (`topNotice`, `#194F90`) e **CTA clara**
  (`announcement`, `#ECF5FA`), editáveis em `articleCta.json`. Aparecem em todas as
  páginas exceto home (`hideTopBars`).
- A barra clara mostra só um texto (removidos countdown/botão).

## 8. Página de produtos — `src/pages/produtos.astro` → `src/components/local/ProdutosPage.astro`
- Layout espelha a loja oficial: **filtros na lateral + grade de 3 colunas**.
  Lista plana `produtos` (hardcoded no componente); cada item traz
  `nome/desc/preco/precoNum/img/slug/linha/necessidade`.
- **Filtros** (client-side, `is:inline` em JS puro): Linhas de produto, Necessidade e
  faixa de Preço, mais "Limpar tudo" e contador de itens. No mobile o painel colapsa.
  *Gotcha:* o slider usa `step="1"` e, no topo da faixa, não filtra. Com step maior o
  item mais caro (X₂O, US$ 5.995) ficava fora por arredondamento do step.
- **Card** no padrão oficial: foto sangrando na largura total sobre fundo próprio,
  nome/descrição/preço centralizados, **sem caixa colorida em volta do texto**.
  O card inteiro linka para o artigo do produto.
- Fotos em `public/assets/produtos/<img>`; CTA "Falar com um Brand Partner" usa o
  WhatsApp de `localBusiness.json`.

## 8b. Os 25 artigos de produto — `src/content/blog/<slug>.md`
- Um artigo por produto, com o **conteúdo oficial traduzido** da loja LifeWave
  (`lifewave.com/wellnesspatchesoficial/store/product/<SKU>`), a pedido do Brand
  Partner (uso de material aprovado pela marca).
- Estrutura: intro → `## Benefícios` → seções extras → `## Como usar` →
  `## Cuidados e advertências` → `## Perguntas frequentes (FAQ)`. O template do
  artigo injeta sozinho o accordion, as 3 perguntas fixas, as CTAs e o aviso legal.
- **Só entram as FAQs específicas do produto** — as 3 genéricas de fototerapia já
  vêm do template (`[slug].astro`), então repeti-las duplicaria.
- **Gotcha:** nunca começar parágrafo do fim da matéria com `**Negrito:**` — o script
  do template converte `<p><strong>` final em item de FAQ (foi o que fez "Cuidados:"
  virar pergunta). Por isso "Cuidados" é uma seção `##` com texto simples.
- **Compliance:** nunca descrever onde aplicar o adesivo — sempre "conforme a
  orientação oficial da LifeWave". Frequência de uso (5-7x/semana etc.) pode.
  Regras dos EUA (restrição por estado, política de reembolso, financiamento) foram
  omitidas por não valerem no Brasil.

### Base de conhecimento — `knowledge/products/loja-oficial.json`
Coleta dos 25 produtos da loja oficial (descrição, benefícios, instruções, cautions,
preço, SKU, **217 FAQs** e URL da foto original). Serve de fonte para reprocessar os
artigos ou atualizar a `/produtos` sem raspar o site de novo. As páginas oficiais são
**SSR** — dá pra buscar com `curl` simples, sem browser.

## 9. Admin
- **Cores neutras** (preto/branco/cinza, sem enfeites de cor).
- **Logo do painel** = `siteConfig.logo` (`AdminNav.tsx` recebe `logo`/`siteName` do
  `AdminLayout`).
- Nova página **Inscritos** (`src/pages/admin/inscritos.astro` + link no `AdminNav`):
  tabela dos leads de `subscribers.json` (lê do repo → live em prod) + export CSV.

## 10. Integrações / lógica
- **Contador regressivo: REMOVIDO** (2026-09-03). O script do `BaseLayout` e o uso de
  `CountdownBoxes.astro` foram retirados; as CTAs passaram a ter chamada fixa
  ("Apresentação online e gratuita sobre a LifeWave"), sem horário nem timer.
  `CountdownBoxes.astro` segue no repo, mas **sem uso**.
- **WebinarJam** (hash `ykzwy0b7`): embed-**form** na home; embed-**button** (modal,
  `formTemplate=8`) nos artigos. Scripts carregam do domínio deles → só renderizam
  no domínio publicado.
- **Formulário próprio** (quando usado): POST `/api/subscribe` salva
  `{name, whatsapp, email, interest, source}` em `subscribers.json` + Brevo se
  configurado. (Na home atual foi substituído pelo WebinarJam.)
- **AI generator + OpenRouter** conectado (`src/plugins/ai-generator`).
- **Simple Icons** (`src/lib/brandIcons.ts`): paths oficiais das marcas para footer
  e share.

- **Links rastreáveis** `/eua`, `/ue`, `/br` (`src/pages/{eua,ue,br}.astro` +
  `src/components/links/LinkRastreavel.astro`): tela azul rápida, pixel + evento `link_rastreavel`
  com `regiao`, e segue para o destino definido em cada página. `lifewave.team` deve redirecionar
  (308, com o caminho) para `brandpartner.team`: o pixel só dispara nos domínios do tracking-kit.

## 11. Config / infra (dados do usuário — `src/data/`)
- `siteConfig.json`: `theme.primary=#194F90`, `theme.accent=#5EB3E4`,
  `theme.font=montserrat`, `logo=/logo.png`, `logoHeight`, `url=https://brandpartner.team`,
  `footer.description/copyright`.
- `menu.json`: Apresentação · Produtos · Artigos.
- **Domínio principal** `brandpartner.team` (+ www → apex) no projeto Vercel
  `lifewave` (time `empreendedorus`). `lifewave.team` também segue apontado ao
  mesmo projeto (pode virar redirect → brandpartner.team). DNS de ambos na
  Cloudflare (registros A `216.198.79.1` + `64.29.17.1`, CNAME www →
  `cname.vercel-dns.com`, todos DNS-only).

---

## 12. Como reaplicar em outro template limpo (guia p/ outra IA)

1. **Aplicar o design system primeiro** (§1): tokens de cor em `global.css`, combo
   de fonte Montserrat+Geist, hierarquia por tag (h1/h2=display, h3=body). Isso
   sozinho já dá 80% do "refinamento visual".
2. **Componentes reutilizáveis** que carregam a personalização (copiar/adaptar):
   `ApresentacaoLanding.astro`, `ProdutosPage.astro`, `CountdownBoxes.astro`,
   `brandIcons.ts`, e os scripts do `BaseLayout` (contador) e do `[slug].astro`
   (FAQ accordion, distribuição de CTA inline, facade de vídeo).
3. **Regras de ouro** (gotchas que quebram se ignorados):
   - `<script is:inline>` = **JS puro**, nunca TypeScript (`as`, generics).
   - CSS de elementos criados em runtime (FAQ accordion, `.iti`, WebinarJam) precisa
     ser **`is:global`** — scoped não pega.
   - Para mudar tamanho de título, use a tag certa ou `!important` (regras globais de
     `h1/h2/h3` vencem o Tailwind).
   - CTAs/cards usam `#ECF5FA` de fundo, **sem borderline** no site público.
4. **Fontes de verdade complementares:** `CLAUDE.md`, `DESIGN.md`, `PRODUCT.md`,
   `PLUGIN_SYSTEM.md` (docs do scaffold) + o histórico em `git log origin/main`.

---

## 13. Deploy (resumo — ver detalhes no processo do time)
`viniciususouzax/lifewave` → Vercel auto-deploy do `main`. Deploy via **worktree em
cima do `origin/main`** (o main local fica atrás), copiando só o tema e **excluindo**
`src/content`, `src/data` e `public/uploads`. Exceções de `src/data` sobem
explicitamente (`menu.json`, `siteConfig.json` com `social` zerado, `articleCta.json`).
**Nunca** subir `subscribers.json` (inscritos reais gravados pela API em prod).
