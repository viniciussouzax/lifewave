import fotoSantiagoVecina from "./assets/palestrantes/santiago-vecina.webp?url";
import fotoDiogoTome from "./assets/palestrantes/diogo-tome.webp?url";
import fotoKhrishnaBorges from "./assets/palestrantes/khrishna-borges.webp?url";
import fotoLuizCarlos from "./assets/palestrantes/luiz-carlos-oliveira.webp?url";
import fotoChrisBettamio from "./assets/palestrantes/chris-bettamio.webp?url";
import fotoRaulNogueira from "./assets/palestrantes/raul-nogueira.webp?url";
import fotoSimoneMuraro from "./assets/palestrantes/simone-muraro.webp?url";
import fotoPatriciaDuque from "./assets/palestrantes/patricia-duque.webp?url";
import fotoAleNogueira from "./assets/palestrantes/ale-nogueira.webp?url";
import fotoSilviaMiotto from "./assets/palestrantes/silvia-miotto.webp?url";
import fotoGiuliannaMeneghello from "./assets/palestrantes/giulianna-meneghello.webp?url";

// Início do evento: sábado, 07/11/2026, 8:30 AM no horário da Flórida (EST, UTC-5).
export const EVENT_START = new Date("2026-11-07T08:30:00-05:00");

export const LUMA_URL = "https://luma.com/sl1o7gj5";

// Vídeo do VideoAsk no hero (pedido do dono, 23/10/2026), no lugar do formulário. O link de
// compartilhar do VideoAsk (https://www.videoask.com/f...). Vazio = o hero mostra um espaço reservado.
// `?justvideo`: só o vídeo, sem os botões e campos de resposta do VideoAsk.
// /ads (página das campanhas pagas, 29/10/2026) mantém o vídeo anterior; as outras ficam com o novo.
export const VIDEOASK_URL = /\/ads\/?$/.test(location.pathname)
  ? "https://www.videoask.com/fknpd1f02?justvideo"
  : "https://www.videoask.com/ft0739dpx?justvideo";

// URL que recebe os leads via POST JSON. Vazio = não envia, só redireciona.
// Worker em workers/lista-inscritos/, grava na tabela leads do D1 "brazilian-conference".
export const LEAD_ENDPOINT = "https://brazilian-conference-leads.viniciussouza-on.workers.dev";

export const event = {
  name: "Brazilian Conference",
  theme: "Longevidade & Vitalidade",
  date: "Sábado, 07 de novembro de 2026",
  time: "8:30 AM às 2:30 PM",
  venue: "MUST University",
  address: "70 SW 10th St, Deerfield Beach, FL 33441",
  price: "$20",
};

/**
 * LOTES DO INGRESSO (pedido do dono, 19/10/2026). Cada lote vale até o fim do dia `ate`, no horário da
 * Flórida (onde é o evento). O lote atual é o primeiro que ainda não acabou; a página destaca ele e
 * mostra os anteriores como encerrados. As datas vieram como "até 01/10" e "até 07/10", mas o evento é
 * em 07/11 e o 1º lote vai até 25/10: o 2º e o 3º são em novembro. O 2º lote foi até 06/11 para o $50
 * valer só no dia do evento (pedido do dono, 02/11/2026). No dia do evento o lote de $50 saiu e o $20
 * vale até o fim do dia 07/11 (pedido do dono, 07/11/2026).
 */
export const lotes = [
  { nome: "1º lote", ate: "25/10", fim: "2026-10-25T23:59:59-04:00", preco: "$10" },
  { nome: "2º lote", ate: "07/11", fim: "2026-11-07T23:59:59-05:00", preco: "$20", obs: "dia do evento" },
];

/** O lote que vale agora (o último, depois que todos acabam). */
export function loteAtual(agora = new Date()) {
  return lotes.find((l) => agora.getTime() <= new Date(l.fim).getTime()) ?? lotes[lotes.length - 1];
}

/**
 * Palestrantes da seção "Palestrantes" (speakers.tsx). As fotos vão em ./assets/palestrantes; sem foto, o
 * card mostra um microfone. Lugares que faltarem para 5 aparecem como "Em breve".
 */
/** `credentials`: as siglas depois do nome (MSN, APRN…), mostradas no modal. `bio`: um item por parágrafo. */
export type Speaker = { name: string; credentials?: string; role: string; photo?: string; bio?: string[] };
// Textos e fotos enviados pelo dono (17/10/2026), na ordem em que vieram; a foto do Dr. Diogo Tomé veio em 18/10/2026 e foi trocada em 19/10/2026.
export const speakers: Speaker[] = [
  {
    name: "Dr. Santiago Vecina",
    photo: fotoSantiagoVecina,
    role: "Médico | Nutrologia | Saúde e Longevidade",
    bio: [
      "Com uma trajetória que conecta a prática médica à nutrologia, à longevidade e à gestão de negócios na área da saúde, o Dr. Santiago Vecina desenvolve uma visão integrada do bem-estar humano, valorizando a saúde como fundamento para a vitalidade, a qualidade de vida e a performance ao longo dos anos.",
      "Sua atuação reúne conhecimento médico, visão empreendedora e interesse pela inovação aplicada à saúde, em um momento em que a ciência, a tecnologia e a busca por uma vida mais saudável ampliam as possibilidades de cuidado e prevenção.",
      "Na 1ª Conferência de Brasileiros nos EUA, sua participação representa a conexão entre medicina, inovação e o futuro do wellness, trazendo ao público uma perspectiva sobre a importância de investir em saúde e longevidade.",
    ],
  },
  {
    name: "Dr. Diogo Tomé",
    photo: fotoDiogoTome,
    role: "Dental Surgeon | Implant Specialist | Clinical & Academic Practice",
    bio: [
      "Dr. Diogo Tomé é cirurgião-dentista com atuação especializada em implantodontia, dedicando sua prática clínica à reabilitação oral e à excelência no cuidado odontológico.",
      "Com formação em implantodontia e treinamento especializado na Harvard Medical School, reúne experiência clínica e perspectiva acadêmica, conectando conhecimento científico, aprimoramento profissional e avanços na área da saúde oral.",
      "Sua atuação reflete o compromisso com a evolução contínua da odontologia, a inovação em tratamentos e a busca por resultados que contribuam para a função, a saúde e a qualidade de vida dos pacientes.",
      "Na 1ª Conferência de Brasileiros nos EUA, sua participação destaca a importância da especialização, da educação continuada e da conexão internacional para o desenvolvimento da saúde e da excelência profissional.",
    ],
  },
  {
    name: "Dr. Krishna Borges",
    photo: fotoKhrishnaBorges,
    credentials: "Board Certified Functional Medicine-MSN, APRN, FNP-BC",
    role: "Fundadora da MetaHealth | Saúde Integrativa, Funcional, Hormonal e Longevidade",
    bio: [
      "Krishna Borges é uma profissional de saúde com formação avançada e certificação como APRN. Fundadora da MetaHealth, na Flórida, construiu sua atuação na integração entre medicina convencional, abordagens funcionais e ortomoleculares, saúde hormonal e estética avançada.",
      "Sua formação complementar inclui certificação em terapias hormonais com treinamento avançado em anatomia pelo American College of Surgeons e capacitação em medicina funcional, antienvelhecimento e procedimentos estéticos.",
      "À frente da MetaHealth, desenvolve uma abordagem individualizada de cuidado, com foco na investigação das causas subjacentes das queixas de saúde, na avaliação integral do paciente e na construção de estratégias personalizadas de bem-estar e qualidade de vida.",
      "Na 1ª Conferência de Brasileiros nos EUA, sua participação representa a conexão entre conhecimento clínico, inovação e uma visão ampliada de saúde e longevidade, contribuindo para o diálogo sobre as novas perspectivas do wellness e o futuro do cuidado humano.",
    ],
  },
  {
    name: "Chris Bettamio",
    photo: fotoChrisBettamio,
    role: "Psicanalista | Mentora em Autodesenvolvimento | Consciência e Equilíbrio Integral",
    bio: [
      "Cris Bettamio é psicanalista e mentora em autodesenvolvimento, dedicada a acompanhar pessoas em jornadas de autoconhecimento, expansão da consciência e transformação pessoal.",
      "Seu trabalho propõe um olhar integrado sobre o ser humano, reconhecendo a conexão entre mente, corpo e espírito como parte de um processo de desenvolvimento que busca mais equilíbrio, clareza e alinhamento nas diferentes dimensões da vida.",
      "Por meio de uma abordagem voltada à consciência e ao desenvolvimento pessoal, Cris convida cada indivíduo a aprofundar o conhecimento de si mesmo, reconhecer padrões e construir uma relação mais consciente com suas emoções, escolhas e propósito.",
      "Na 1ª Conferência de Brasileiros nos EUA, sua participação contribui para ampliar a compreensão de wellness para além do físico, trazendo para o centro da conversa a saúde emocional, o autoconhecimento e a busca por equilíbrio integral.",
    ],
  },
  {
    name: "Dr. Luiz Carlos G. Oliveira",
    photo: fotoLuizCarlos,
    role: "Fisioterapia, reabilitação e abordagens integrativas em saúde",
    bio: [
      "Dr. Luiz Carlos G. Oliveira possui formação em Educação Física, Pedagogia e Fisioterapia, além de pós-graduação em Traumatologia, com ênfase em terapias manuais.",
      "Ao longo de sua trajetória, ampliou seus conhecimentos em reabilitação funcional, RPG, Pilates, auriculoterapia e terapias complementares, incluindo biomagnetismo, ozonioterapia e hidrogênio molecular. Também possui formação em Medical Assistant e Phlebotomy, realizada em Orlando, Flórida, em 2025.",
      "Sua atuação reúne diferentes áreas do conhecimento relacionadas ao movimento, à recuperação funcional e às abordagens integrativas em saúde, refletindo seu interesse pelo desenvolvimento de práticas e recursos voltados ao bem-estar e à qualidade de vida.",
      "Sua participação no evento Longevidade e Vitalidade contribui para ampliar o diálogo sobre a integração entre conhecimento, inovação e diferentes abordagens de cuidado, em busca de novas perspectivas para a saúde e a longevidade.",
    ],
  },
];

/**
 * Seção "Palestrantes" (pedido do dono, 21/10/2026), logo abaixo do painel dos profissionais da saúde,
 * igual a ela. Enquanto os nomes não chegam, a seção mostra cards "Em breve" (speakers.tsx).
 */
export const palestrantes: Speaker[] = [
  // Textos e fotos enviados pelo dono (21/10/2026), na ordem em que vieram.
  {
    name: "Raul Nogueira",
    photo: fotoRaulNogueira,
    role: "Empresário e Investidor | Partner da AKTO Capital | Mercado Imobiliário e Gestão Patrimonial",
    bio: [
      "Empresário e investidor há mais de 20 anos, sendo mais de uma década no mercado americano, Raul Nogueira construiu sua trajetória conectando visão estratégica, investimentos e desenvolvimento de negócios, com foco na criação de valor e na construção de patrimônio de longo prazo.",
      "Atualmente, é Partner da AKTO Capital, empresa que origina, estrutura e conduz projetos imobiliários residenciais e comerciais nos Estados Unidos, com atuação na Flórida e na Carolina do Norte. Seu trabalho contempla uma visão abrangente do patrimônio, considerando não apenas a origem e a alocação do capital, mas também sua proteção, os aspectos tributários e o planejamento da transferência entre gerações.",
      "Cristão, casado há 23 anos com Alê Nogueira e pai de Davi, Sara e Rebecca, Raul fundamenta sua visão de negócios em princípios de responsabilidade, propósito e legado. Para ele, o capital representa uma forma de mordomia: administrar com sabedoria aquilo que nos foi confiado, reconhecendo a responsabilidade que acompanha cada decisão.",
      "Na 1ª Conferência de Brasileiros nos EUA — Longevidade, Conexões & Negócios, sua participação traz uma perspectiva sobre empreendedorismo e crescimento do mercado do wellness, destacando a importância de tomar decisões conscientes para alinhar estratégia financeira, valores familiares e visão de futuro.",
    ],
  },
  {
    name: "Simone Muraro",
    photo: fotoSimoneMuraro,
    role: "Empreendedora | Marketing Esportivo | Diretora 1-Star LifeWave",
    bio: [
      "Conectar pessoas, transformar oportunidades e inspirar novas perspectivas de vida e negócios. Essa é a essência da trajetória de Simone Muraro, empreendedora com mais de 25 anos de experiência em marketing, eventos e desenvolvimento de negócios.",
      "Com formação em Marketing Esportivo e uma sólida vivência no universo empresarial, Simone construiu sua carreira reconhecendo o valor das conexões estratégicas, da comunicação e da capacidade de transformar ideias em oportunidades concretas.",
      "Como Diretora 1-Star da LifeWave, amplia sua atuação para o mercado de wellness e longevidade, unindo espírito empreendedor, visão de futuro e interesse pelas inovações que vêm redefinindo a relação entre bem-estar, qualidade de vida e desenvolvimento pessoal.",
      "Na 1ª Conferência de Brasileiros nos EUA — Longevidade & Vitalidade, Simone traz uma perspectiva que une experiência empresarial e novas oportunidades de mercado, em um cenário no qual longevidade, inovação e empreendedorismo ganham cada vez mais relevância.",
      "Sua trajetória traduz uma convicção: as grandes transformações começam com uma visão, ganham força por meio das conexões certas e se tornam realidade quando encontram propósito e ação.",
    ],
  },
  {
    name: "Patrícia Duque",
    photo: fotoPatriciaDuque,
    role: "Engenheira de Computação | Diretora 1-Star LifeWave | Tecnologia, Inovação e Wellness",
    bio: [
      "Engenheira de Computação, Patrícia Duque possui mais de 25 anos de experiência nas áreas de tecnologia, sistemas, projetos e inovação, com uma trajetória dedicada à transformação de negócios, à melhoria de processos e à busca por soluções que gerem valor para pessoas e organizações.",
      "Sua atuação profissional reúne visão estratégica, conhecimento tecnológico e interesse pelo potencial da inovação na promoção de uma vida com mais qualidade, equilíbrio e propósito. Ao longo de sua jornada, desenvolveu uma perspectiva que conecta a evolução tecnológica às necessidades humanas, reconhecendo que o verdadeiro progresso deve contribuir não apenas para a produtividade, mas também para o bem-estar e a qualidade de vida.",
      "Como Diretora 1-Star da LifeWave, Patrícia amplia essa visão para o universo do wellness e da longevidade, explorando novas possibilidades de conexão entre tecnologia, autocuidado e desenvolvimento humano. Seu trabalho busca despertar a consciência sobre a importância de olhar para a saúde de forma integral e de considerar a inovação como parte das conversas sobre o futuro do bem-estar.",
      "Na 1ª Conferência de Brasileiros nos EUA, sua participação reforça a conexão entre tecnologia, inovação e wellness, convidando o público a refletir sobre como novas perspectivas e soluções podem contribuir para uma vida mais consciente, saudável e equilibrada.",
    ],
  },  {
    name: "Alê Nogueira",
    photo: fotoAleNogueira,
    role: "Diretora 3 Star LifeWave | Brand Partner Independente | Wellness, Fototerapia e Qualidade de Vida",
    bio: [
      "Brasileira residente na Flórida há 11 anos, Alê Nogueira construiu sua trajetória conectando pessoas, conhecimento e oportunidades em torno de um propósito: inspirar a comunidade brasileira a buscar mais saúde, qualidade de vida e realização pessoal, mesmo longe de casa.",
      "Pioneira como Brand Partner independente da LifeWave na equipe Brasileiros pelo Mundo, Alê atua na divulgação de tecnologias voltadas ao wellness, com destaque para a fototerapia e a tecnologia X39, compartilhando informações e experiências que despertam o interesse por novas possibilidades de cuidado e bem-estar.",
      "À frente de uma comunidade com mais de 60 mil pessoas, seu trabalho vai além de apresentar uma tecnologia: representa uma jornada de conexão, acolhimento e inspiração, incentivando pessoas a conhecer novas perspectivas para o cuidado pessoal e a construção de seus próprios caminhos.",
      "Na 1ª Conferência de Brasileiros nos EUA — Longevidade, Conexões & Negócios, sua participação representa a conexão entre inovação, wellness, empreendedorismo e comunidade, trazendo uma perspectiva sobre como novas tecnologias e oportunidades podem inspirar pessoas a cuidar de si, encontrar propósito e construir novos projetos de vida nos Estados Unidos.",
    ],
  },
  // Texto e foto enviados pelo dono (21/10/2026); o texto veio em primeira pessoa e ficou assim.
  {
    name: "Silvia Miotto",
    photo: fotoSilviaMiotto,
    role: "Dentista e Advogada | Wellness, Longevidade e Qualidade de Vida",
    bio: [
      "Dentista e advogada de formação, sempre fui movida pela curiosidade, pelo conhecimento e pela paixão por cuidar das pessoas.",
      "Ao longo da minha trajetória, desenvolvi um interesse especial pelo universo do wellness, da longevidade e da qualidade de vida.",
      "Acredito que viver bem é muito mais do que viver muitos anos. É cultivar saúde, equilíbrio, energia e vitalidade para aproveitar cada fase da vida.",
      "Hoje, minha paixão é continuar aprendendo, explorando novas possibilidades e inspirando pessoas a fazerem do bem-estar uma escolha diária.",
      "Porque mais importante do que viver mais é viver melhor.",
      "É justamente esta mensagem que apoia a minha participação na primeira edição do Brazilian Conference Longevidade e Vitalidade.",
    ],
  },
  // Texto e foto enviados por Simone Muraro (04/11/2026).
  {
    name: "Giulianna Carbonari Meneghello",
    photo: fotoGiuliannaMeneghello,
    role: "Presidente da MUST University | Educação, Marketing e Liderança Educacional",
    bio: [
      "Giulianna Carbonari Meneghello é publicitária, especialista em Administração de Marketing, Educação Online, Marketing de Relacionamento e Comunicação Persuasiva pelo MIT. Mestre em Novas Tecnologias em Educação, doutoranda em Liderança Educacional.",
      "Com mais de 25 anos de experiência no setor educacional, foi cofundadora, ao lado de sua família, da Anhanguera Educacional S.A., primeiro grupo educacional brasileiro a abrir capital na Bolsa de Valores.",
      "Atualmente, é presidente da MUST University, na Flórida, diretora de Relações Institucionais do Instituto Êxito e conselheira da Câmara de Educação da Associação Comercial de São Paulo.",
      "Sua trajetória é marcada pelo empreendedorismo, pela inovação e pelo compromisso com a transformação social por meio da educação. Sua missão é dar continuidade ao legado familiar de democratização do acesso ao ensino, promovendo oportunidades, inclusão e responsabilidade social, com a convicção de que a educação transforma vidas e deve ultrapassar fronteiras.",
    ],
  },
];

export const exhibitors = [
  "Lifewave",
  "Allura",
  "MetaHealth & Wellness",
  "Thermomix",
  "Northwestern Mutual",
  "Spa de la Vie",
  "Light Life Access Bars",
  "Total Prestige",
];
