// Copiado de shadcn-space/radix/blocks/feature-21/feature.tsx (Feature 21 - Strategy Feature Section)
// e ajustado: seção "Sobre o evento" com o texto atual do evento à esquerda e, à direita,
// a programação do evento.
import { motion } from "motion/react";
import cartazEvento from "./assets/cartaz-evento.webp?url";


// Programação do evento (texto enviado pelo Vinicius; ordem e etapas revistas em 19/10/2026). Só os
// títulos, sem descrições.
const schedule: { title: string }[] = [
  { title: "Credenciamento e recepção" },
  { title: "Welcome Coffee" },
  { title: "Abertura oficial" },
  { title: "Histórias reais, experiências e transformação" },
  { title: "Overview do mercado Wellness (tendências, inovações e oportunidades)" },
  { title: "Wellness Experience: intervalo, confraternização e experiências" },
  { title: "Painel com profissionais da saúde" },
  { title: "Painel com expositores Wellness" },
  { title: "Sorteio de brindes" },
  { title: "Encerramento" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const fadeRight = {
  hidden: { opacity: 0, x: 30 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const About = () => {
  return (
    <section id="sobre" className="scroll-mt-20 overflow-x-clip bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Coluna da esquerda */}
          <motion.div
            className="flex flex-col gap-10 lg:col-span-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <div className="flex flex-col items-start gap-4 text-left">
              <motion.h2
                variants={fadeUp}
                className="bc-display text-3xl font-semibold uppercase leading-tight tracking-[0.06em] text-[#0b2a5c] md:text-4xl"
              >
                Sobre o evento
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg font-light leading-relaxed text-[#0b2a5c]/85 sm:text-xl">
                O <strong className="font-semibold text-primary">1º Brazilian Conference</strong> será
                uma experiência única no universo do wellness. O evento conecta profissionais da área da
                saúde e medicina integrativa com o público que se interessa por abordagens naturais de
                saúde e bem-estar.
              </motion.p>
              <motion.p variants={fadeUp} className="text-lg font-light leading-relaxed text-[#0b2a5c]/85 sm:text-xl">
                O evento reúne conteúdos que exploram como a tecnologia pode ampliar perspectivas para uma
                vida com mais <strong className="font-semibold text-primary">vitalidade</strong>.
              </motion.p>
              <motion.p variants={fadeUp} className="text-lg font-light leading-relaxed text-[#0b2a5c]/85 sm:text-xl">
                <strong className="font-semibold text-primary">Viva essa Experiência! Seja bem-vindo(a)!</strong>
              </motion.p>
            </div>

            {/* Cartaz do evento (trocado pelo novo em 19/10/2026). Os lotes do ingresso saíram daqui e ficam na seção de preços (precos.tsx, 23/10/2026). */}
            <motion.img
              variants={fadeUp}
              src={cartazEvento}
              alt="Cartaz da 1ª edição da Brazilian Conference: 07 de novembro, sábado, das 8:30 AM às 2:30 PM, em Deerfield Beach, Flórida"
              width={800}
              height={1016}
              loading="lazy"
              decoding="async"
              className="h-auto w-full max-w-md rounded-2xl shadow-lg"
            />
          </motion.div>
          <div className="hidden lg:col-span-1 lg:block" />

          {/* Coluna da direita: programação do evento */}
          <motion.div
            className="relative lg:col-span-5"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            variants={stagger}
          >
            <motion.h3
              variants={fadeUp}
              className="bc-display mb-6 text-xl font-semibold uppercase tracking-[0.08em] text-[#0b2a5c]"
            >
              Programação
            </motion.h3>
            <ol className="relative flex flex-col gap-6 pl-9">
              {schedule.map((item, i) => (
                <motion.li key={item.title} variants={fadeRight} className="relative">
                  {/* Segmento curto ligando este step ao próximo (não aparece no último) */}
                  {i < schedule.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] top-7 -bottom-5 w-px bg-[#0b2a5c]/25"
                    />
                  )}
                  <span className="bc-mono absolute -left-[37px] top-0 flex size-6 items-center justify-center rounded-full bg-[#0b2a5c] text-xs font-semibold text-white">
                    {i + 1}
                  </span>
                  <p className="text-lg font-medium leading-snug text-[#0b2a5c]">{item.title}</p>
                </motion.li>
              ))}
            </ol>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;
