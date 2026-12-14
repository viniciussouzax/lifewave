// Hero do Brazilian Conference (braziliancon/hero.tsx) para a apresentação: mesmo fundo
// Prism, selo de data, título, subtítulo, contagem e o card à direita. O selo e a contagem seguem
// o horário escolhido no formulário (vindos da API do EverWebinar no fuso do aparelho).
//
// A VIRADA DA SESSÃO (pedido do dono, 17/10/2026): quando a sessão escolhida começa, o relógio vira o
// selo "Ao vivo" pulsando por 1 minuto (quem se inscreve nesse minuto entra nela, e o botão diz
// "Entrar agora"). Depois ela sai da lista, os horários são buscados de novo e o relógio recomeça
// para a seguinte. Vale para as sessões de 15 em 15 minutos e para as de horário fixo.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import PrismBackground from "@/components/ui/prism-background";
import { Badge } from "@/components/ui/badge";
import Logo from "./logo";
import MenuLateral from "./menu";
import Countdown from "./countdown";
import LeadCard from "./form";
import { API_HORARIOS, asHora, estaAoVivo, fusoDoNavegador, jaPassou, webinar, type Horario } from "./data";

const easeOut = [0.21, 0.47, 0.32, 0.98] as const;

/** Ordem de início; sem instante calculado, no fim. */
const porInicio = (a: Horario, b: Horario) => {
  const ta = a.inicio ? new Date(a.inicio).getTime() : Infinity;
  const tb = b.inicio ? new Date(b.inicio).getTime() : Infinity;
  return ta === tb ? 0 : ta < tb ? -1 : 1;
};

export default function Hero({ rodape }: { rodape?: React.ReactNode }) {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [horario, setHorario] = useState("");
  const [pais, setPais] = useState<string | null>(null);
  // O relógio da página: a cada segundo decide se a sessão está ao vivo ou já passou.
  const [agora, setAgora] = useState(() => Date.now());

  // A pessoa escolheu a sessão no menu? Então ela fica até começar. Sem escolha dela, a página
  // segue sempre a sessão mais próxima: uma sessão nova mais cedo (que só aparece numa busca
  // posterior) passa a ser a escolhida. Antes, a da virada ficava presa (domingo 11h com uma
  // sessão daqui a 14 minutos na lista, 17/10/2026).
  const escolhaDaPessoa = useRef(false);
  const escolher = useCallback((id: string) => {
    escolhaDaPessoa.current = true;
    setHorario(id);
  }, []);

  // Busca (ou rebusca) os horários, em ordem de início. O filtro de novo aqui porque a API guarda a
  // lista por até 60 s.
  const carregar = useCallback(() => {
    return fetch(`${API_HORARIOS}?fuso=${encodeURIComponent(fusoDoNavegador())}`)
      .then((r) => r.json())
      .then((j) => {
        const lista: Horario[] = (j.ok ? j.horarios : []).filter((h: Horario) => !jaPassou(h)).sort(porInicio);
        if (typeof j.pais === "string") setPais(j.pais);
        setHorarios(lista);
        setHorario((atual) =>
          escolhaDaPessoa.current && lista.some((h) => h.id === atual) ? atual : (lista[0]?.id ?? ""),
        );
      })
      .catch(() => setHorarios((atual) => atual.filter((h) => !jaPassou(h))))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    void carregar();
    const t = setInterval(() => setAgora(Date.now()), 1000);
    // Página aberta há tempo: a cada 5 minutos busca de novo, para sessões novas aparecerem.
    const r = setInterval(() => void carregar(), 5 * 60_000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [carregar]);

  // Passou 1 minuto do início de alguma sessão: ela sai, a lista é buscada de novo (vêm as novas
  // sessões) e, se era a escolhida, a seguinte assume.
  const passou = horarios.some((h) => jaPassou(h, agora));
  useEffect(() => {
    if (!passou) return;
    const restantes = horarios.filter((h) => !jaPassou(h));
    setHorarios(restantes);
    setHorario((escolha) => {
      if (restantes.some((h) => h.id === escolha)) return escolha;
      // A sessão da pessoa começou e passou: volta a seguir a mais próxima.
      escolhaDaPessoa.current = false;
      return restantes[0]?.id ?? "";
    });
    void carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- roda na virada, não a cada mudança da lista
  }, [passou, carregar]);

  // Sem nenhuma sessão na lista (todas passaram e a API ainda não trouxe as novas): tenta a cada minuto.
  const vazia = !carregando && horarios.length === 0;
  useEffect(() => {
    if (!vazia) return;
    const t = setInterval(() => void carregar(), 60_000);
    return () => clearInterval(t);
  }, [vazia, carregar]);

  const escolhido = horarios.find((h) => h.id === horario);
  const aoVivo = !!escolhido && estaAoVivo(escolhido, agora);
  const inicio = useMemo(() => (escolhido?.inicio ? new Date(escolhido.inicio) : null), [escolhido?.inicio]);
  const mes = inicio ? inicio.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "").toUpperCase() : "AO";
  const dia = inicio ? String(inicio.getDate()).padStart(2, "0") : "VIVO";
  const quando = inicio
    ? `${inicio.toLocaleDateString("pt-BR", { weekday: "long" }).replace(/^./, (c) => c.toUpperCase())} ${asHora(inicio)}`
    : "Escolha o seu horário";

  return (
    <section className="relative flex w-full flex-col">
      {/* Tela inteira (min-h-svh), com o rodapé no fim, sobre o mesmo fundo. */}
      <div className="relative flex min-h-svh w-full flex-col overflow-hidden">
        {/* Fundo animado + luz suave atrás do texto */}
        <PrismBackground />

        {/* Nav transparente: logo e o botão do menu lateral */}
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 pt-6 sm:px-10 sm:pt-8 lg:px-12">
          <a href="/" aria-label="LifeWave Brand Partner" className="block w-1/2 max-w-[200px] shrink-0 md:w-auto">
            <Logo />
          </a>
          <MenuLateral />
        </header>

        <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-12 px-6 pt-10 pb-16 sm:px-10 sm:pt-12 lg:px-12 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div className="flex min-w-0 flex-col items-start gap-7 text-left">
              {/* Selo de data (card-24) */}
              <div className="flex items-center gap-3">
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.25 }}
                  className="bc-mono flex w-12 shrink-0 flex-col items-center overflow-hidden rounded-lg bg-white shadow-sm"
                >
                  <span className="w-full bg-[#0b2a5c] py-0.5 text-center text-[12px] leading-tight font-semibold tracking-wide text-white">
                    {mes}
                  </span>
                  <span className={inicio ? "py-1.5 text-[24px] font-bold leading-none text-[#0b2a5c]" : "py-2 text-[13px] font-bold leading-none text-[#0b2a5c]"}>{dia}</span>
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: easeOut, delay: 0.35 }}
                  className="bc-mono flex flex-col text-[14px] leading-[1.4] font-medium text-[#0b2a5c]"
                >
                  <span>{quando}</span>
                  <span>{webinar.eyebrow}</span>
                </motion.p>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: easeOut, delay: 0.1 }}
                className="bc-display max-w-3xl text-[2.05rem] min-[400px]:text-[2.3rem] font-semibold uppercase leading-[1.02] tracking-[0.04em] text-[#0b2a5c] sm:text-6xl lg:text-[43px] xl:text-[52px]"
              >
                {webinar.title}
              </motion.h1>

              {/* Badges do shadcn (components/ui/badge), no tom do título. */}
              <motion.ul
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: easeOut, delay: 0.15 }}
                className="-mt-2 flex flex-wrap gap-2"
                aria-label="Temas da apresentação"
              >
                {webinar.tags.map((tag) => (
                  <li key={tag}>
                    <Badge
                      variant="outline"
                      className="h-auto border-[#0b2a5c]/25 bg-white/70 px-3 py-1 text-[13px] font-medium text-[#0b2a5c] backdrop-blur-sm"
                    >
                      {tag}
                    </Badge>
                  </li>
                ))}
              </motion.ul>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: easeOut, delay: 0.2 }}
                className="max-w-[52ch] text-pretty text-[18px] font-normal leading-[1.55] text-[#0b2a5c]/80"
              >
                {webinar.subtitle}
              </motion.p>

              {inicio && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, ease: easeOut, delay: 0.3 }}
                  className="w-full md:w-auto"
                >
                  <Countdown target={inicio} />
                </motion.div>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: easeOut, delay: 0.25 }}
            >
              <LeadCard
                className="mx-auto w-full max-w-md lg:mr-0"
                horarios={horarios}
                carregando={carregando}
                horario={horario}
                onHorario={escolher}
                paisDetectado={pais}
                aoVivo={aoVivo}
              />
            </motion.div>
          </div>
        </main>

        {rodape}
      </div>
    </section>
  );
}
