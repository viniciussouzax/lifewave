// Copiado de shadcn-space/radix/marquee/marquee-02.tsx (Marquee 02 - Brands) e ajustado:
// faixa logo depois do hero com os logos dos expositores, todos na mesma altura.
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import lifewave from "./assets/logos/lifewave.png?url";
import northwesternMutual from "./assets/logos/northwestern-mutual.png?url";
import thermomix from "./assets/logos/thermomix-vorwerk.png?url";
import royalPrestige from "./assets/logos/royal-prestige.png?url";
import spaDeLaVie from "./assets/logos/spa-de-la-vie.png?url";
import allura from "./assets/logos/allura.png?url";
import lightLife from "./assets/logos/light-life-access-bars.png?url";
import newLife from "./assets/logos/new-life-health-energy.png?url";
import metaHealth from "./assets/logos/metahealth-wellness.png?url";
import rio from "./assets/logos/rio-arquitetura-design.png?url";
import passoni from "./assets/logos/passoni-skincare.png?url";

/**
 * `info`: o texto do modal do expositor (seção Expositores, expositores.tsx), um item por parágrafo.
 * `cloudClassName`: tamanho do logo na grade da seção Expositores, quando o padrão fica pequeno (logos quadrados).
 */
export type Brand = {
  image: string; name: string; className?: string; cloudClassName?: string;
  /** No modal do expositor: o nome completo (título), a frase de apresentação e os parágrafos, como o expositor mandou. */
  titulo?: string; slogan?: string; info?: string[];
  /** Selo de destaque sobre o logo (ex.: "Oferta"). */
  badge?: string;
  /** Card de oferta no modal do expositor/parceiro. */
  oferta?: string;
};

/** Selo de destaque no canto do logo. Decorativo: o texto também vai no alt do logo. */
export const badgeClasses =
  "pointer-events-none absolute -right-3 -top-2 rounded-full bg-[#e11d48] px-2 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wider text-white shadow-sm lg:text-[11px]";

// Também mostrados na seção Expositores (expositores.tsx), com o modal de cada um.
export const brandList: Brand[] = [
  {
    image: lifewave, name: "Lifewave",
    titulo: "LifeWave",
    info: [
      "A LifeWave é uma empresa internacional de tecnologia para o bem-estar, dedicada ao desenvolvimento de soluções inovadoras que integram ciência, tecnologia e qualidade de vida.",
      "Com foco em tecnologias não invasivas baseadas em luz, a empresa desenvolve produtos que buscam apoiar a vitalidade e o bem-estar, explorando novas possibilidades para o cuidado pessoal.",
      "Por meio de inovação, empreendedorismo e uma comunidade global, a LifeWave busca inspirar pessoas a conhecer novas abordagens para o bem-estar e descobrir possibilidades para uma vida com mais qualidade.",
    ],
  },
  // 20% menor do que era: 172px de largura no celular e 176px (max-w-44) no desktop.
  {
    image: northwesternMutual, name: "Northwestern Mutual", className: "h-[29px] max-w-[141px] lg:h-8",
    titulo: "Northwestern Mutual",
    slogan: "Financial Wellness | Proteção Financeira | Planejamento para o Futuro",
    info: [
      "O bem-estar vai além da saúde física. Ter tranquilidade para tomar decisões, proteger quem amamos e construir um futuro com mais segurança também faz parte de uma vida equilibrada.",
      "A Northwestern Mutual é uma empresa de serviços financeiros dos Estados Unidos que atua nas áreas de seguros de vida, planejamento financeiro e estratégias para o futuro, ajudando pessoas e famílias a se prepararem para diferentes fases da vida e para os imprevistos que podem surgir ao longo do caminho.",
      "Com uma abordagem que conecta proteção financeira, planejamento de longo prazo e objetivos familiares, a empresa reforça a importância de cuidar não apenas do presente, mas também das possibilidades e responsabilidades do amanhã.",
      "Na 1ª Conferência de Brasileiros nos EUA, a Northwestern Mutual traz uma perspectiva essencial para o conceito de wellness: reconhecer que saúde financeira e qualidade de vida caminham juntas e que construir segurança para o futuro também é uma forma de cuidar de si e de quem amamos.",
    ],
  },
  {
    image: thermomix, name: "Thermomix Vorwerk",
    titulo: "Thermomix®",
    info: [
      "A Thermomix®, da Vorwerk, representa uma nova maneira de cozinhar, na qual tecnologia, inteligência e criatividade se encontram para transformar a experiência na cozinha. Com um sistema multifuncional que reúne diversas etapas do preparo em um único equipamento, a Thermomix simplifica processos e abre espaço para explorar novos sabores, receitas e possibilidades culinárias.",
      "Muito além da praticidade, a tecnologia Thermomix convida a redescobrir o prazer de cozinhar, experimentar ingredientes e personalizar refeições de acordo com as preferências e necessidades de cada família.",
      "Na First Brazilian Conference in the USA — Longevidade e Vitalidade, a Thermomix destaca como a inovação pode aproximar a tecnologia do cotidiano, inspirando novas experiências culinárias e uma relação mais criativa e prazerosa com a alimentação.",
    ],
  },
  {
    image: royalPrestige, name: "Royal Prestige",
    titulo: "Royal Prestige",
    info: [
      "A Royal Prestige é uma marca reconhecida por seus utensílios de cozinha de alta qualidade, desenvolvidos para proporcionar praticidade, durabilidade e uma experiência diferenciada no preparo dos alimentos.",
      "Com foco em soluções para a cozinha e no preparo consciente das refeições, a marca valoriza a importância dos hábitos alimentares no cotidiano e o papel que a alimentação desempenha em uma rotina de bem-estar.",
      "Sua participação na First Brazilian Conference in the USA — Longevidade e Vitalidade reforça a conexão entre escolhas diárias, alimentação e qualidade de vida, convidando o público a refletir sobre como pequenos hábitos podem contribuir para uma vida mais equilibrada e saudável.",
    ],
  },
  // E-Energy USA saiu de novo em 18/10/2026 (pedido do dono).
  // Logo quadrado: um pouco mais alto para o nome ficar legível.
  {
    image: spaDeLaVie, name: "Spa de la Vie", className: "h-12 lg:h-14", cloudClassName: "max-h-16 lg:max-h-20",
    titulo: "Spa De La Vie",
    slogan: "Beleza, autocuidado e bem-estar em harmonia.",
    info: [
      "O Spa De La Vie é um espaço dedicado ao cuidado pessoal, ao relaxamento e à valorização do bem-estar. Com seis anos de atuação e duas unidades localizadas nos resorts Wyndham, em Pompano Beach, os proprietários Frank e Jeane de Assis oferecem experiências que unem acolhimento, conforto e atenção aos detalhes, proporcionando momentos de relaxamento, renovação das energias e pausa na rotina.",
      "Seu portfólio inclui massagens relaxantes e terapêuticas, tratamentos faciais, terapias corporais e serviços de cuidados pessoais, sempre com atenção individualizada às necessidades de cada cliente.",
      "A participação do Spa De La Vie no primeiro Brazilian Convention Longevidade e Vitalidade reforça a importância de olhar para a saúde e a qualidade de vida de forma integral, valorizando práticas que nos ajudam a viver melhor, com mais consciência, equilíbrio e vitalidade.",
    ],
  },
  // 10% menor que os demais (36/40px de altura).
  {
    image: allura, name: "Allura", className: "h-8 lg:h-9",
    titulo: "Allura Health & Wellness",
    slogan: "Medicina integrativa, conhecimento e inovação a serviço da longevidade.",
    info: [
      "Localizada em North Miami Beach, a Allura Health & Wellness é um centro dedicado à medicina integrativa e ao bem-estar, que busca conectar ciência, tecnologia e abordagens complementares de cuidado para promover uma visão mais ampla e individualizada da saúde.",
      "À frente dessa proposta está Luiz F. Santiago, empreendedor, pesquisador e estudioso da saúde integrativa, cuja trajetória foi motivada pela busca por novas perspectivas de cuidado e pela compreensão de como diferentes abordagens podem contribuir para a saúde e a qualidade de vida. Seu trabalho reflete o interesse contínuo pelo conhecimento, pela inovação e pelas possibilidades que emergem da integração entre ciência, tecnologia e cuidado humanizado.",
      "A Allura reúne diferentes recursos e terapias voltados ao bem-estar, à recuperação física e à longevidade, incluindo terapias com hidrogênio molecular, terapias intravenosas, abordagens complementares e tecnologias aplicadas ao acompanhamento do bem-estar, além de tratamentos estéticos e cuidados personalizados.",
      "Mais do que oferecer serviços, a proposta da Allura é estimular uma visão integral do indivíduo, considerando a importância de compreender o corpo, os hábitos e os diferentes fatores que influenciam a saúde e o equilíbrio ao longo da vida.",
      "Sua participação no evento Longevidade e Vitalidade reforça a importância do conhecimento, da investigação e da busca por novas perspectivas na saúde integrativa, convidando o público a ampliar sua compreensão sobre bem-estar, prevenção e qualidade de vida.",
    ],
  },
  // Logo largo de três linhas: mais alto para "Access Bars" ficar legível.
  // Texto enviado pela Simone em 07/11/2026, 09:01 (aprovado pelo dono às 11:03).
  {
    image: lightLife, name: "Light Life Vida Leve Access Bars", className: "h-12 max-w-48 lg:h-14", cloudClassName: "max-h-16 lg:max-h-20",
    titulo: "Light Life Vida Leve Access Bars",
    slogan: "Descubra o poder transformador das Barras de Access com Vitar! Libere energia estagnada e crenças limitantes para maior clareza mental, redução de estresse e bem-estar emocional.",
    info: [
      "As Barras de Access (Access Bars) são uma técnica de bem-estar desenvolvida por Gary Douglas, fundador da metodologia Access Consciousness.",
      "Consiste em um toque suave em 32 pontos específicos da cabeça, que, segundo a metodologia, estariam relacionados a diferentes áreas da vida, como: dinheiro e abundância; criatividade; controle e pensamentos; relacionamentos; sexualidade; alegria e tristeza; corpo e consciência; paz e tranquilidade.",
    ],
  },
  // FuXion saiu da faixa e dos expositores (pedido do dono, 26/10/2026); a logo continua em ./assets/logos/fuxion.png.
  // Logo quadrado como o do Spa de la Vie, 10% maior que ele (48/56px de altura).
  {
    image: newLife, name: "New Life Health Energy", className: "h-[53px] lg:h-[62px]", cloudClassName: "max-h-16 lg:max-h-20",
    titulo: "New Life Health Energy by Nipponflex",
    slogan: "Tecnologia | Bem-estar | Qualidade de Vida",
    info: [
      "A New Life Health Energy by Nipponflex integra o universo do bem-estar e da tecnologia, apresentando soluções voltadas ao conforto e à qualidade de vida. Por meio de produtos e tecnologias desenvolvidos para o cuidado pessoal, a marca reforça a importância de incorporar momentos de descanso, conforto e autocuidado à rotina.",
      "Sua participação na 1ª Conferência de Brasileiros nos EUA amplia a conversa sobre wellness e inovação, destacando como tecnologia, hábitos conscientes e atenção ao bem-estar podem fazer parte de uma abordagem mais abrangente de qualidade de vida.",
      "Um convite para conhecer novas possibilidades de integrar tecnologia e autocuidado ao dia a dia.",
    ],
  },
  // Entrou em 20/10/2026. Logo quase quadrado (ícone + nome), na altura do New Life.
  {
    image: metaHealth, name: "MetaHealth & Wellness", className: "h-[53px] lg:h-[62px]", cloudClassName: "max-h-16 lg:max-h-20",
    titulo: "MetaHealth & Wellness",
    info: [
      "A MetaHealth & Wellness é uma clínica de saúde integrativa, funcional, hormonal e estética localizada em Deerfield Beach, na Flórida. Sob a liderança de Dr. Krishna Borges, Board Certified Functional Medicine-MSN, APRN, FNP-BC, a empresa combina conhecimento clínico, tecnologia diagnóstica e uma abordagem personalizada para oferecer cuidados que consideram o indivíduo como um todo.",
      "Seu trabalho abrange medicina funcional, equilíbrio hormonal, controle médico do peso, saúde intestinal, tratamentos estéticos e programas de bem-estar. A proposta é compreender as necessidades de cada pessoa, investigar fatores que podem estar relacionados aos seus sintomas e desenvolver planos de cuidado individualizados, respeitando seus objetivos e seu histórico de saúde.",
      "Com atendimento presencial e opções de telemedicina em toda a Flórida, a MetaHealth une ciência, cuidado humanizado e acompanhamento profissional para promover uma abordagem mais integrada à saúde, à qualidade de vida e ao envelhecimento saudável.",
    ],
  },
  // Entraram em 02/11/2026 (pedido da Simone, aprovado pelo dono). A Rio é parceira/apoiadora, não expositora:
  // a seção passou a se chamar "Expositores e Apoiadores". Logo 2:1, um pouco mais alto para "BRASIL" ficar legível.
  {
    image: rio, name: "Rio Arquitetura & Design Brasil", className: "h-12 lg:h-14", cloudClassName: "max-h-14 lg:max-h-20", badge: "Oferta",
    titulo: "Rio Arquitetura & Design Brasil",
    slogan: "Parceira do Brazilian Conference",
    info: [
      "A Rio Arquitetura & Design conecta arquitetura, interiores e lifestyle por meio de uma revista impressa e on-line.",
      "Também ofereço serviços de fotografia profissional para valorizar projetos, espaços e histórias com um olhar editorial.",
    ],
    oferta: "Valor especial no dia do evento: 3 fotos profissionais editadas por $25",
  },
  // Logo largo e baixo (3,4:1): na altura padrão da faixa.
  {
    image: passoni, name: "Passoni Skincare", className: "h-10 lg:h-12",
    titulo: "Passoni Skincare",
    slogan: "Effortless Beauty. Beleza natural, eficaz e descomplicada.",
    info: [
      "Uma nova forma de cuidar da pele, onde a simplicidade encontra a alta performance.",
      "A Passoni Skincare é uma marca americana de skincare natural e orgânico, criada para transformar o cuidado diário com a pele em um ritual simples, prazeroso e eficaz. Sua filosofia, Effortless Beauty, nasce da ideia de que uma pele bonita e saudável não precisa de uma rotina complicada ou de inúmeros produtos, mas de escolhas inteligentes e fórmulas de qualidade.",
      "Fundada por Tatiane Passoni, especialista em estética e formuladora de skincare de alta performance, a marca nasceu de uma experiência pessoal. Após enfrentar problemas de pele durante anos e acompanhar de perto as dificuldades de suas clientes, Tatiane percebeu algo em comum: muitas mulheres acumulavam produtos, investiam em rotinas extensas e, frequentemente, sentiam-se confusas sobre o que usar, em qual ordem e como manter a constância dos cuidados.",
      "Foi dessa percepção que surgiu a Passoni Skincare, com uma proposta clara: menos produtos, mais praticidade e resultados, sem abrir mão da qualidade.",
      "A linha reúne fórmulas multifuncionais, desenvolvidas com ingredientes botânicos cuidadosamente selecionados, óleos vegetais ricos em antioxidantes e ativos de alta performance. Seus produtos são pensados para atender diferentes tipos de pele, oferecendo cuidados que ajudam a promover hidratação, luminosidade, nutrição e uma aparência saudável, sem ingredientes reconhecidos como disruptores endócrinos.",
      "Mais do que desenvolver cosméticos, a Passoni Skincare busca simplificar a relação das pessoas com a própria beleza, mostrando que o autocuidado pode ser eficiente, consciente e acessível à rotina de cada pessoa.",
      "Sua participação no evento Longevidade e Vitalidade reforça essa filosofia: cuidar da pele também faz parte de uma visão mais ampla de bem-estar e valorizando a beleza natural em todas as fases da vida.",
    ],
  },
];

/**
 * EXPOSITORES ESCONDIDOS CONFORME A ORIGEM DO LINK (pedido do dono, 19/10/2026): quem chega pelo link
 * de um divulgador (`?utm_source=gasparetto`) não vê o expositor da lista dele, nem na faixa do topo
 * nem na grade de expositores. Quem chega sem essa origem vê todos. Vale SÓ com a UTM no link (19/10/2026):
 * a página não lembra da origem para isto (abrir de novo sem o link mostra todos), embora o formulário
 * continue lembrando dela para dar o crédito da inscrição. Chave = utm_source em minúsculas; valor = `name`.
 */
const OCULTOS_POR_ORIGEM: Record<string, string[]> = {
  // As duas grafias: o link foi divulgado como "Gaspareto" (um t).
  gasparetto: ["Northwestern Mutual"],
  gaspareto: ["Northwestern Mutual"],
};

/** Os expositores que esta visita vê (todos, menos os escondidos para a origem dela). */
export function marcasDaVisita(): Brand[] {
  let fonte = "";
  try {
    const q = new URLSearchParams(location.search);
    // `?id=` vale como utm_source, como no formulário (webinar/data.ts, origemAtual).
    fonte = (q.get("utm_source") || q.get("id") || "").trim().toLowerCase();
  } catch {
    /* sem acesso à URL: mostra todos */
  }
  const ocultos = OCULTOS_POR_ORIGEM[fonte] ?? [];
  return brandList.filter((b) => !ocultos.includes(b.name));
}

/** Velocidade da faixa, igual no celular e no computador. */
const PX_POR_SEGUNDO = 79;
/** Cópias da lista lado a lado: com três, a tela sempre fica coberta, mesmo com poucas logos. */
const COPIAS = 3;

/**
 * A FAIXA DE LOGOS abaixo do hero. Cada logo anda sozinha (a mesma animação, ao mesmo tempo), e não a
 * faixa inteira: no celular de verdade, uma faixa animada de milhares de pixels de largura passa do
 * limite da GPU e as logos somem (14/10 e de novo em 19/10/2026, com a lista mais curta do link do
 * Gaspareto). Logo pequena = camada pequena, que qualquer aparelho desenha.
 * O movimento é uma animação CSS (theme.css, `bc-logo-anda`), feita pelo navegador: movê-las por
 * script, quadro a quadro, fazia as logos tremerem no iPhone. O script só mede quanto anda uma volta
 * (do começo da 1ª cópia ao da 2ª) e liga a animação de todas no mesmo instante; a emenda não aparece.
 */
export default function BrandsMarquee() {
  const marcas = useMemo(marcasDaVisita, []);
  const faixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = faixa.current;
    if (!el) return;
    const itens = Array.from(el.children) as HTMLElement[];
    const porCopia = itens.length / COPIAS;
    const medir = () => {
      const volta = itens[porCopia].offsetLeft - itens[0].offsetLeft;
      if (volta <= 0) return;
      el.style.setProperty("--volta", `${volta}px`);
      el.style.setProperty("--duracao", `${(volta / PX_POR_SEGUNDO).toFixed(2)}s`);
      el.classList.add("bc-andando");
    };
    medir();
    window.addEventListener("resize", medir);
    // As logos carregam depois da primeira medida: mede de novo quando cada uma chegar.
    for (const img of Array.from(el.querySelectorAll("img"))) if (!img.complete) img.addEventListener("load", medir, { once: true });
    // Fora da tela, a animação pausa (economia de bateria).
    const vista = new IntersectionObserver(([e]) => el.classList.toggle("bc-pausada", !e.isIntersecting));
    vista.observe(el);
    return () => {
      window.removeEventListener("resize", medir);
      vista.disconnect();
    };
  }, [marcas]);

  return (
    <section aria-label="Expositores e Apoiadores" className="border-y border-[#0b2a5c]/10 bg-white py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* A faixa não reage a cursor, clique nem toque (pointer-events-none): a rolagem da página passa
            direto por ela. O esmaecimento das bordas é feito com degradês por cima, não com mask-image. */}
        <div className="bc-marquee pointer-events-none relative overflow-hidden select-none">
          <div ref={faixa} className="flex w-max">
            {Array.from({ length: COPIAS }, (_, copia) =>
              marcas.map((brand) => (
                <div
                  key={`${copia}-${brand.name}`}
                  aria-hidden={copia > 0 || undefined}
                  className="bc-logo relative mr-12 flex min-h-14 shrink-0 items-center lg:mr-20"
                >
                  <img
                    src={brand.image}
                    alt={copia > 0 ? "" : brand.name}
                    draggable={false}
                    className={cn("h-9 w-auto max-w-44 object-contain lg:h-10", brand.className)}
                  />
                  {/* O selo "Oferta" aparece só na seção Expositores e Apoiadores, não nesta faixa (pedido do dono, 04/11/2026). */}
                </div>
              )),
            )}
          </div>
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-white to-transparent" />
          <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[6%] bg-gradient-to-l from-white to-transparent" />
        </div>
      </div>
    </section>
  );
}
