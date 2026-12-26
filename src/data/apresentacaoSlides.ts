// Slides da apresentação "Lifewave" (rota /apresentacao-slides).
// Ordem, títulos e textos seguem o PPT original (AleLightItUp version.pptx).
// `ppt` = número do slide no PPT. Textos do PPT, só com a ortografia corrigida.
// Slides 49 e 52: o PPT citava o link de loja LifeWave.com/anogueira; ficou de fora até o dono dizer qual entra.

export const AVISOS = {
  en: 'LIFEWAVE PRODUCTS ARE NOT INTENDED TO DIAGNOSE, TREAT, CURE OR PREVENT ANY DISEASE OR MEDICAL CONDITION.',
  pt: 'OS PRODUTOS LIFEWAVE NÃO SE DESTINAM A DIAGNOSTICAR, TRATAR, CURAR OU PREVENIR QUALQUER DOENÇA OU CONDIÇÃO MÉDICA.',
  pt2: 'Os produtos LifeWave não se destinam a diagnosticar, tratar, curar ou prevenir qualquer doença ou condição médica.',
  renda:
    'LifeWave não faz nenhuma promessa ou garantias com relação às suas receitas. O sucesso ou fracasso de cada Brand Partner (BP), como em qualquer outro negócio, depende das suas habilidades e esforços pessoais. Você não deve confiar nos resultados de outros BP como indicador dos seus possíveis recebimentos.',
} as const;

export type Aviso = keyof typeof AVISOS;

export interface Img {
  s: string; // arquivo em /apresentacao-slides/
  a: string; // texto alternativo
  c?: string; // legenda (texto do PPT)
}

export interface Card {
  h: string;
  p?: string;
}

export interface Col {
  h: string;
  li: string[];
  suave?: boolean;
}

export type Layout = 'capa' | 'titulo' | 'img' | 'video' | 'lista' | 'cards' | 'duas' | 'texto' | 'vazio';

export interface Slide {
  ppt: number;
  t: string; // título curto (lista de slides)
  l: Layout;
  eyebrow?: string;
  h?: string;
  sub?: string;
  ps?: string[];
  li?: string[];
  cards?: Card[];
  nc?: number; // colunas dos cards
  cols?: Col[];
  imgs?: Img[];
  lado?: boolean; // imagem ao lado do texto (senão, abaixo/galeria)
  video?: { poster?: string; arquivo?: string; link?: string };
  aviso?: Aviso[];
  fecho?: string[]; // linhas de destaque no rodapé do conteúdo
  logo?: boolean;
}

const I = (n: number | string, a: string, c?: string): Img => ({ s: `image${n}.webp`, a, ...(c ? { c } : {}) });

export const slides: Slide[] = [
  { ppt: 1, t: 'Boas-vindas (vídeo)', l: 'video', h: 'Iniciaremos em BREVE', sub: 'SEJA MUITO BEM VINDO', video: { poster: 'image1.webp', arquivo: 'VAECneyjn8k.mp4' } },
  { ppt: 2, t: 'Aviso legal (vídeo)', l: 'video', video: { poster: 'image15.webp', arquivo: 'VAECFRUq5sA.mp4' }, aviso: ['en', 'pt'] },
  { ppt: 3, t: 'Vamos nos conhecer', l: 'titulo', h: 'VAMOS NOS CONHECER!' },
  { ppt: 4, t: 'Vamos começar em poucos minutos', l: 'titulo', h: 'VAMOS COMEÇAR EM POUCOS MINUTOS', sub: 'Pegue papel e caneta para fazer suas anotações e escreva suas dúvidas no chat.' },
  { ppt: 5, t: 'A tecnologia & a oportunidade', l: 'capa', h: 'A TECNOLOGIA & A OPORTUNIDADE', logo: true },
  {
    ppt: 6, t: 'Aviso legal', l: 'texto', h: 'AVISO LEGAL',
    ps: ['Este evento tem fins educacionais e é apresentado por Brand Partners de LifeWave. Não se destina a fornecer aconselhamento médico a ninguém. O produto compartilhado não deve ser usado para diagnosticar, tratar, curar ou prevenir qualquer doença ou enfermidade. O conteúdo deste evento não foi avaliado pela FDA. Consulte seu médico ou profissional de saúde antes de fazer qualquer mudança importante em sua saúde ou estilo de vida.'],
  },
  { ppt: 7, t: 'É possível envelhecer com qualidade?', l: 'img', imgs: [I(17, 'É POSSÍVEL ENVELHECER COM QUALIDADE DIANTE DA NOSSA REALIDADE?')] },
  { ppt: 8, t: 'Autocura e regeneração', l: 'img', imgs: [I(18, 'Autocura e Regeneração. O corpo humano possui uma incrível capacidade de autocura e regeneração, impulsionada por sistemas como a resposta imunológica, a renovação celular e a ação das células-tronco.')] },
  { ppt: 9, t: 'A realidade!', l: 'img', imgs: [I(19, 'A realidade! Alimentação com déficit nutricional, sedentarismo, hidratação insuficiente, qualidade de sono, efeitos secundários dos medicamentos, processo normal de envelhecimento, diminuição expressiva dos níveis de peptídeo do corpo bem como das células-tronco ativas.')] },
  { ppt: 10, t: 'Células-tronco: o poder da renovação', l: 'img', imgs: [I(20, 'CÉLULAS-TRONCO: O PODER DA RENOVAÇÃO DO SEU CORPO')] },
  {
    ppt: 11, t: 'Declínio celular', l: 'lista', h: 'DECLÍNIO CELULAR',
    li: [
      'Aos 20 anos, o nível de GHK-Cu - Peptídeo de Cobre responsável pela atividade das células-tronco é muito elevado.',
      'Aos 30 anos, apenas metade das células-tronco estão ativas.',
      'Aos 60 anos, menos de 10% das células-tronco estão ativas.',
    ],
    fecho: ['Quanto menos células-tronco mais rápido envelhecemos e mais lento nos curamos.'],
    aviso: ['en'],
  },
  { ppt: 12, t: 'Anúncios de células-tronco (print)', l: 'img', imgs: [I(22, 'Colagem de anúncios sobre terapia com células-tronco')] },
  { ppt: 13, t: 'A revolução da saúde (vídeo)', l: 'video', h: 'A REVOLUÇÃO DA SAÚDE', sub: 'Saúde · Liberdade · Propósito', video: { link: 'https://youtu.be/F9MKaGc9uPY' }, aviso: ['en', 'pt'] },
  { ppt: 14, t: 'Fototerapia', l: 'titulo', h: 'FOTOTERAPIA', imgs: [I(27, 'Floresta com raios de sol')], lado: true },
  {
    ppt: 15, t: 'Como o X39 funciona', l: 'lista', h: 'COMO O X39 FUNCIONA',
    li: ['Forma proprietária de fototerapia', 'tecnologia patenteada de nanocristais', 'não invasivo', 'não transdérmico', 'sem drogas, químicos ou estimulantes', 'reflete a luz'],
    imgs: [I(28, 'Caixa do X39'), I(29, 'Adesivo X39 na ponta dos dedos')], lado: true,
  },
  { ppt: 16, t: 'Dar o comando certo', l: 'titulo', h: 'DAR O COMANDO CERTO', imgs: [I(30, 'Dedo acionando um interruptor')], lado: true },
  { ppt: 17, t: 'Vídeo', l: 'video', video: { poster: 'image31.webp', arquivo: 'VAHUjDivu3s.mp4' } },
  {
    ppt: 18, t: 'Benefícios do X39', l: 'cards', h: 'BENEFÍCIOS DO X39', nc: 4,
    cards: [
      { h: 'AUMENTA FORÇA' }, { h: 'REDUZ INFLAMAÇÃO' }, { h: 'AUMENTA RESISTÊNCIA' }, { h: 'ENERGIA & VITALIDADE' },
      { h: 'CLAREZA MENTAL' }, { h: 'SONO RESTAURADOR' }, { h: 'APARÊNCIA DA PELE MELHORADA' }, { h: 'RECUPERAÇÃO DAS CONDIÇÕES MUSCULARES E ESQUELÉTICAS' },
    ],
    fecho: ['ALCANCE A SAÚDE IDEAL', 'UM ESTADO DE COMPLETO BEM-ESTAR FÍSICO, MENTAL E SOCIAL.'], aviso: ['pt2'],
  },
  {
    ppt: 19, t: 'X39 - resultados no longo prazo', l: 'cards', h: 'X39 - RESULTADOS NO LONGO PRAZO', sub: 'De acordo com estudos de caso no site thisisitinfo.com', nc: 4,
    cards: [{ h: 'COLÁGENO AUMENTA' }, { h: '4.000 GENES COMEÇAM A SER RECONFIGURADOS' }, { h: 'CÉREBRO SE EQUILIBRA' }, { h: 'CORAÇÃO REJUVENESCE' }],
  },
  {
    ppt: 20, t: 'Como usar?', l: 'lista', h: 'COMO USAR?',
    li: ['Use por 12 horas e descanse por 12 horas para regenerar e rejuvenescer.', 'Descarte o adesivo usado.', 'Use um novo adesivo todos os dias.', 'Você pode usar mais de um ao mesmo tempo.', 'Beba bastante água.'],
    aviso: ['en', 'pt'],
  },
  { ppt: 21, t: 'thisisitinfo.pt (print)', l: 'img', imgs: [I(38, 'Site thisisitinfo no notebook e no celular', 'THISISITINFO.PT')] },
  {
    ppt: 22, t: 'Tecnologia patenteada', l: 'texto', h: 'TECNOLOGIA PATENTEADA',
    ps: ['“causa efeitos benéficos ao fornecer fototerapia no corpo humano (...) como resultado da elevação de peptídeos de cobre, incluindo ativação de células-tronco, melhorias na energia e aumento de antioxidantes, redução de inflamação, gerenciamento de dor, melhoria em estamina, elevação da produção de colágeno, melhor cicatrização.”'],
    imgs: [I(39, 'Documento da patente com selo')], lado: true,
  },
  { ppt: 23, t: 'Depoimentos', l: 'titulo', h: 'DEPOIMENTOS', imgs: [I(28, 'Caixa do X39')], lado: true, aviso: ['pt2'] },
  {
    ppt: 24, t: 'Depoimento: semanas 0, 1 e 10 (aparelho CPAC)', l: 'img', sub: 'Aparelho CPAC: Continuous Positive Airway Pressure',
    imgs: [I(43, 'Registro do aparelho na semana zero', 'semana zero'), I(42, 'Registro do aparelho na semana 1', 'semana 1'), I(41, 'Registro do aparelho na semana 10', 'semana 10')],
  },
  {
    ppt: 25, t: 'Depoimento: dia 0 a semana 10', l: 'img',
    imgs: [I(44, 'Fotos do dia zero', 'Dia Zero'), I(45, 'Fotos da semana 1', 'SEMANA 01'), I(46, 'Fotos da semana 8', 'SEMANA 08'), I(47, 'Fotos da semana 10', 'SEMANA 10')],
  },
  { ppt: 26, t: 'Depoimento (prints)', l: 'img', imgs: [I(48, 'Depoimento 1'), I(50, 'Depoimento 2'), I(49, 'Depoimento 3')] },
  { ppt: 27, t: 'Depoimento (print)', l: 'img', imgs: [I(51, 'Depoimento')] },
  { ppt: 28, t: 'Depoimento (print)', l: 'img', imgs: [I(52, 'Depoimento')], aviso: ['pt2'] },
  { ppt: 29, t: 'Depoimento (print)', l: 'img', imgs: [I(53, 'Depoimento')], aviso: ['pt2'] },
  { ppt: 30, t: 'Depoimento (prints)', l: 'img', imgs: [I(54, 'Depoimento 1'), I(55, 'Depoimento 2')], aviso: ['pt2'] },
  { ppt: 31, t: 'Depoimento (print)', l: 'img', imgs: [I(56, 'Depoimento')], aviso: ['pt2'] },
  { ppt: 32, t: 'Depoimento (print)', l: 'img', imgs: [I(57, 'Depoimento')], aviso: ['pt2'] },
  { ppt: 33, t: 'Depoimento (fotos)', l: 'img', imgs: [I(60, 'Foto 1'), I(59, 'Foto 2'), I(58, 'Foto 3'), I(61, 'Foto 4')], aviso: ['pt2'] },
  { ppt: 34, t: 'Depoimento (print)', l: 'img', imgs: [I(62, 'Depoimento')], aviso: ['pt2'] },
  {
    ppt: 35, t: 'Caso: hérnias de disco', l: 'texto',
    ps: ['Os patches de células-tronco aumentam a produção de novas células-tronco, que entram na circulação e viajam para onde são necessárias. Aqui está uma imagem da cicatrização ocorrendo em quatro (4) hérnias de disco no pescoço de um indivíduo. O cirurgião disse: "É um milagre, eu só vi isso quatro vezes em milhares de pacientes".'],
    imgs: [I(63, 'Exames do pescoço em novembro de 2018 e abril de 2020')], lado: true, aviso: ['pt2'],
  },
  { ppt: 36, t: 'Depoimento (vídeo)', l: 'video', video: { poster: 'image64.webp', arquivo: 'VAHX1-BzE6M.mp4' }, aviso: ['pt2'] },
  { ppt: 37, t: 'lifewaveresults.com (vídeo)', l: 'video', sub: 'LIFEWAVERESULTS.COM', video: { poster: 'image65.webp', arquivo: 'VAHIR2TkPQI.mp4' }, aviso: ['pt2'] },
  { ppt: 38, t: 'Desportistas profissionais', l: 'img', imgs: [I(66, 'DESPORTISTAS PROFISSIONAIS MUNDIAL - X39')] },
  { ppt: 39, t: 'Desportistas profissionais (2)', l: 'img', imgs: [I(67, 'DESPORTISTAS PROFISSIONAIS MUNDIAL - X39')] },
  { ppt: 40, t: 'Depoimentos de atletas e figuras públicas', l: 'img', imgs: [I(68, 'Treino na academia'), I(71, 'Depoimento de Robert F. Kennedy Jr.')] },
  {
    ppt: 41, t: 'David Schmidt', l: 'lista', eyebrow: 'A MENTE VISIONÁRIA POR TRÁS DA INOVAÇÃO', h: 'DAVID SCHMIDT',
    li: [
      'Engenheiro, pesquisador e empreendedor, ele dedicou mais de 20 anos ao desenvolvimento de tecnologias que melhoram a performance e a regeneração natural do corpo humano.',
      'Na Marinha dos EUA no desenvolvimento de soluções para aumento de resistência física',
      'CEO da LifeWave, empresa presente em mais de 80 países',
      'Especialista em regeneração celular, iniciou os estudos de células-tronco em 2008.',
      'com 230 patentes aprovadas mundialmente.',
      'Duas vezes premiado com o prêmio de tecnologia avançado do Hall da Fama Internacional',
    ],
    imgs: [I(72, 'David Schmidt')], lado: true, aviso: ['pt'],
  },
  { ppt: 42, t: 'A empresa', l: 'img', imgs: [I(74, 'Nova sede em Draper, Utah, EUA e uma das fábricas em Galway, Irlanda')] },
  { ppt: 43, t: 'Reconhecimentos', l: 'img', imgs: [I(75, 'Reconhecimentos: Biotech Breakthrough Award 2025, Bravo Growth Award e Inc. 5000')] },
  {
    ppt: 44, t: 'Empresa #1 no ranking Momentum (BFH)', l: 'img',
    h: 'Empresa #1 na MOMENTUM Ranking BFH , como melhor empresa de negócios homeoffice pelo businessforhome.org',
    imgs: [I(77, 'Página da LifeWave no Business For Home'), I(78, 'Momentum Rank'), I(79, 'Lista Momentum ranks')], aviso: ['pt'],
  },
  { ppt: 45, t: 'LifeWave é #1 em Momentum', l: 'img', imgs: [I(82, 'LIFEWAVE IS NOW RANKED #1 IN MOMENTUM')] },
  {
    ppt: 46, t: 'Reconhecimento global de inovação', l: 'img', h: 'Earn Global Innovation Recognition', sub: 'Cellergize Morning™ + X39®',
    imgs: [I(84, 'Biotech Breakthrough Award 2025'), I(83, 'Tela de reunião com a LifeWave premiada')], aviso: ['en', 'pt'],
  },
  {
    ppt: 47, t: 'Como viver a experiência com o X39 (link de quem convidou)', l: 'cards', h: 'COMO POSSO VIVER A EXPERIÊNCIA COM O X39?',
    sub: 'Acessar a Loja online através do link de quem te convidou e clicar em SHOP', nc: 3,
    cards: [{ h: 'RETAIL', p: 'Consumo com preço de Varejo' }, { h: 'PREFERRED CUSTOMER', p: 'Consumo com preço de Atacado' }, { h: 'PREFERRED CUSTOMER PLUS', p: 'Consumo com preço de Atacado' }],
    ps: ['Você terá três opções:'], imgs: [I(85, 'Mulher sorrindo')], lado: true,
  },
  { ppt: 48, t: 'Pensei em tantas pessoas', l: 'titulo', h: 'MAS EU PENSEI EM TANTAS PESSOAS DURANTE ESTA APRESENTAÇÃO!', imgs: [I(87, 'Mulher pensativa')], lado: true },
  {
    ppt: 49, t: 'Como viver a experiência com o X39 (minha loja)', l: 'cards', h: 'COMO POSSO VIVER A EXPERIÊNCIA COM O X39?',
    sub: 'Acessar a minha Loja online e clicar em SHOP', nc: 3,
    cards: [{ h: 'RETAIL', p: 'Consumo com preço de Varejo' }, { h: 'PREFERRED CUSTOMER', p: 'Consumo com preço de Atacado' }, { h: 'PREFERRED CUSTOMER PLUS', p: 'Consumo com preço de Atacado' }],
    ps: ['Você terá três opções:'], imgs: [I(85, 'Mulher sorrindo')], lado: true,
  },
  {
    ppt: 50, t: 'Cliente Preferencial Plus', l: 'lista', h: 'CLIENTE PREFERENCIAL PLUS',
    li: ['Plano de mensalidade com preço de atacado', 'Recebe amostras grátis todos os meses', 'Pode recomendar e receber créditos para descontar nas suas compras (limitado a 3 clientes)'],
    imgs: [I(88, 'Amostras de fidelização do Cliente Preferencial Plus')], lado: true,
  },
  {
    ppt: 51, t: 'Brand Partner (link de quem convidou)', l: 'lista', eyebrow: 'COMO POSSO VIVER E COMPARTILHAR A EXPERIÊNCIA COM O X39?', h: 'Brand Partner',
    li: ['Kits familiares com descontos de 30% a 50%', 'Recebe a sua loja online'],
    fecho: ['Acessar a Loja online através do link de quem te convidou e clicar em JOIN'], imgs: [I(85, 'Mulher sorrindo')], lado: true,
  },
  {
    ppt: 52, t: 'Brand Partner (minha loja)', l: 'lista', eyebrow: 'COMO POSSO VIVER E COMPARTILHAR A EXPERIÊNCIA COM O X39?', h: 'Brand Partner',
    li: ['Kits familiares com descontos de 30% a 50%'],
    fecho: ['Acessar a minha Loja online e clicar em JOIN'], imgs: [I(85, 'Mulher sorrindo')], lado: true,
  },
  { ppt: 53, t: 'Como Brand Partner: kits familiares', l: 'img', imgs: [I(89, 'Como Brand Partner. Kits familiares com diferentes preços e quantidades: Starter 3, Core 6, Advanced Plus 11, Premium 20')] },
  {
    ppt: 54, t: 'Preços especiais no atacado (kits)', l: 'cards', lado: true, h: 'PREÇOS ESPECIAIS NO ATACADO', nc: 2,
    cards: [
      { h: 'CORE', p: 'US$ 295.00 - 180PV · 3 Sleeves de X39 · US$ 98.33/unit' },
      { h: 'ADVANCED', p: 'US$ 535.00 - 300PV · 6 Sleeves de X39 · US$ 89.16/unit' },
      { h: 'ADVANCED PLUS', p: 'US$ 975.00 - 500PV · 11 Sleeves de X39 · US$ 88.63/unit' },
      { h: 'PREMIUM', p: 'US$ 1,750.00 - 775PV · 20 Sleeves de X39 · US$ 87.50/unit' },
    ],
    fecho: ['com oportunidade de gerar renda'], imgs: [I(98, 'Selos de garantia de 30, 60 e 90 dias')], aviso: ['en', 'pt'],
  },
  { ppt: 55, t: 'Próximos passos', l: 'img', imgs: [I(101, 'PRÓXIMOS PASSOS')] },
  { ppt: 56, t: 'Reunião de boas-vindas e onboarding', l: 'img', imgs: [I(102, 'Reunião de boas-vindas e onboarding da equipe')] },
  { ppt: 57, t: 'Aqui ninguém começa sozinho', l: 'img', imgs: [I('103-104', 'Portal do time: Aqui ninguém começa sozinho')] },
  { ppt: 58, t: 'Foto da equipe', l: 'img', imgs: [I(105, 'Foto da equipe com a bandeira do Brasil')] },
  { ppt: 59, t: 'Foto do evento', l: 'img', imgs: [I(106, 'Foto do evento')] },
  { ppt: 60, t: 'Brazilian Conference', l: 'img', imgs: [I(107, 'Plateia da Brazilian Conference')] },
  { ppt: 61, t: 'Convenção global (vídeo)', l: 'video', h: 'CONVENÇÃO GLOBAL', sub: 'MAIS DE 8 MIL PESSOAS', video: { poster: 'image108.webp', arquivo: 'VAHIR85fk5Y.mp4' } },
  { ppt: 62, t: 'Slide em branco', l: 'vazio', logo: true },
  { ppt: 63, t: 'Você já se adesivou?', l: 'titulo', h: 'VOCÊ JÁ SE ADESIVOU?', li: ['ELEVAR', 'ATIVAR', 'REGENERAR'], imgs: [I('109-recorte', 'Mulher com um adesivo no ombro')], lado: true },
  { ppt: 64, t: 'LifeWave plano de compensação', l: 'img', imgs: [I(110, 'LIFEWAVE PLANO DE COMPENSAÇÃO')] },
  {
    ppt: 65, t: 'Plano de carreira', l: 'lista', h: 'PLANO DE CARREIRA', nc: 3,
    li: [
      'BRAND PARTNER', 'ACTIVE BRAND PARTNER', '1 STAR MANAGER', '2 STAR MANAGER', '3 STAR MANAGER', '1 STAR DIRECTOR', '2 STAR DIRECTOR',
      '3 STAR DIRECTOR', '1 STAR EXECUTIVE', '2 STAR EXECUTIVE', '3 STAR EXECUTIVE', '1 STAR PRESIDENT', '2 STAR PRESIDENT', '3 STAR PRESIDENT',
    ],
    aviso: ['renda', 'en', 'pt'],
  },
  {
    ppt: 66, t: 'Plano de compensação: 10 formas de ganho', l: 'lista', eyebrow: '10 formas de ganho', h: 'PLANO DE COMPENSAÇÃO', nc: 2,
    li: [
      'FAST START BONUS', 'CLIENTES PREMIUM', 'VENDA VAREJO OU PREFERRED CUSTOMER', 'BÔNUS POR INTRODUÇÃO DO PRODUTO', 'MENTOR MATCHING BONUS',
      'LEVEL EARNING BONUS', 'BÔNUS BINÁRIO DO TIME MAIS FRACO', 'BÔNUS DE INCENTIVO DE CARREIRA', 'BÔNUS DE LIDERANÇA ACIMA DE 600,000 GVU', 'VIAGENS DE INCENTIVO',
    ],
    aviso: ['renda', 'en', 'pt'],
  },
  { ppt: 67, t: 'Nine Ways to Earn (tabela 1)', l: 'img', imgs: [I(112, 'Plano de compensação, Nine Ways to Earn, parte 1')] },
  { ppt: 68, t: 'Nine Ways to Earn (tabela 2)', l: 'img', imgs: [I(114, 'Plano de compensação, Nine Ways to Earn, parte 2')] },
  { ppt: 69, t: 'Viagens de incentivo', l: 'titulo', h: 'VIAGENS DE INCENTIVO', imgs: [I(115, 'Credencial de um evento da LifeWave')], lado: true },
  {
    ppt: 70, t: 'Fast Start Bonus', l: 'lista', eyebrow: 'PLANO DE COMPENSAÇÃO · FAST START BONUS', h: 'Começar é tão simples quanto conhecer 2 pessoas e se tornar MANAGER',
    li: ['Torne-se 1 Star Manager e receba $25 por 9 semanas', 'Torne-se 2 Star Manager e receba $50 por 9 semanas'],
    fecho: ['MANAGER', '10 formas de ganho'], aviso: ['renda', 'en', 'pt'],
  },
  { ppt: 71, t: 'Venda online pela loja (link) e venda direta', l: 'img', imgs: [I(116, 'Vendas Online pela Loja (link) e Venda Direta')] },
  {
    ppt: 72, t: 'A oportunidade acontece quando se criam soluções', l: 'duas', h: 'A OPORTUNIDADE ACONTECE QUANDO SE CRIAM SOLUÇÕES',
    cols: [
      { h: 'PROBLEMAS PARA SEREM SOLUCIONADOS', li: ['Ninguém sabe que suas células-tronco adormecem', 'Muitas pessoas estão com dificuldade financeira'] },
      { h: 'SOLUÇÕES OFERECIDAS PELA LIFEWAVE', li: ['Reativação das células-tronco', 'Negócio gerador de renda'], suave: true },
    ],
  },
  {
    ppt: 73, t: 'Bônus por introdução do produto', l: 'cards', h: 'BÔNUS POR INTRODUÇÃO DO PRODUTO', eyebrow: 'PLANO DE COMPENSAÇÃO', nc: 4,
    cards: [{ h: 'CORE', p: '$35 / 180QV' }, { h: 'ADVANCED', p: '$75 / 300QV' }, { h: 'ADVANCED PLUS', p: '$165 / 500QV' }, { h: 'PREMIUM', p: '$405 / 775QV' }],
    aviso: ['renda', 'en', 'pt'],
  },
  {
    ppt: 74, t: 'Mentor Matching Bonus', l: 'texto', h: 'PAGA ATÉ $20,000 POR PESSOA A CADA NÍVEL', sub: 'POTENCIAL DE 6 GERAÇÕES DE GANHO',
    imgs: [I(118, 'Mentor Matching Bonus: paga até $20,000 por pessoa a cada nível, potencial de 6 gerações')], lado: true,
  },
  {
    ppt: 75, t: 'Negócio convencional x negócio LifeWave', l: 'duas', h: 'NEGÓCIO CONVENCIONAL x NEGÓCIO LIFEWAVE',
    cols: [
      { h: 'NEGÓCIO CONVENCIONAL', li: ['ALTO CUSTO PARA INICIAR', 'ALTO RISCO', 'MUITO ESTRESSE', 'LONGAS HORAS', 'TENTATIVAS E ERROS', 'CURVA DE APRENDIZAGEM', 'POTENCIAL DE GANHO LIMITADO'] },
      { h: 'NEGÓCIO LIFEWAVE', li: ['BAIXO CUSTO PARA INICIAR', 'SEM RISCO', 'SEM ESTRESSE', 'FAÇA A SUA AGENDA', 'SISTEMA COMPROVADO', 'MENTORIA', 'POTENCIAL DE GANHO ILIMITADO'], suave: true },
    ],
  },
  {
    ppt: 76, t: 'O que é importante pra você?', l: 'cards', h: 'O QUE É IMPORTANTE PRA VOCÊ?', nc: 3,
    cards: [{ h: 'TEMPO EM FAMÍLIA' }, { h: 'SEGURANÇA' }, { h: 'VIAGENS' }, { h: 'SAÚDE' }, { h: 'MISSÕES' }, { h: 'ELIMINAR DÍVIDAS' }],
  },
  { ppt: 77, t: 'Você já se adesivou? (final)', l: 'titulo', h: 'VOCÊ JÁ SE ADESIVOU?', li: ['ELEVAR', 'ATIVAR', 'REGENERAR'], imgs: [I('130-recorte', 'Mulher sorrindo com um adesivo no ombro')], lado: true },
  { ppt: 78, t: 'Encerramento (vídeo)', l: 'video', video: { link: 'https://youtu.be/ezRWTXDb9Rw' }, aviso: ['en', 'pt'] },
  { ppt: 79, t: 'Encerramento (logo X39 e avisos)', l: 'titulo', imgs: [I(21, 'Logo LifeWave X39')], aviso: ['en', 'pt'] },
];
