// Seção de preços (pedido do dono, 23/10/2026), logo abaixo dos expositores: os lotes do ingresso à
// esquerda e, à direita, o formulário de inscrição que antes ficava no hero (o hero agora mostra o vídeo
// do VideoAsk). Título e espaçamentos copiados da seção de expositores (logo-cloud-08); os cartões dos
// lotes seguem os da seção "Sobre" (about.tsx), maiores. Fundo azul do footer (pedido do dono, 23/10/2026).
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { loteAtual, lotes } from "./data";
import LeadCard from "./form";

const Precos = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const atual = loteAtual();

  return (
    <section
      id="precos"
      ref={sectionRef}
      aria-labelledby="precos-titulo"
      className="bg-[#0b2a5c] lg:py-16 sm:py-12 py-10 relative overflow-hidden scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto xl:px-16 lg:px-8 px-4 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col gap-3">
            <h3
              id="precos-titulo"
              className="bc-display text-3xl font-semibold uppercase leading-tight tracking-[0.06em] text-white md:text-4xl"
            >
              Ingressos
            </h3>
            <p className="text-sm sm:text-base lg:text-lg text-white/75">
              Quanto antes, menor o preço. Cada lote vale até o fim do dia indicado, no horário da Flórida.
            </p>
          </div>

          {/* Os lotes de data.ts: o atual em destaque, os encerrados apagados e riscados. */}
          <div className="flex flex-col gap-3">
            {lotes.map((l, index) => {
              const eAtual = l === atual;
              const encerrado = new Date(l.fim).getTime() < Date.now();
              return (
                <motion.div
                  key={l.nome}
                  initial={{ opacity: 0, y: 16 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.4, delay: 0.15 + index * 0.08, ease: "easeOut" }}
                  className={
                    eAtual
                      ? "flex items-center justify-between gap-4 rounded-2xl border border-[#0b2a5c]/15 bg-[#e3efff] px-5 py-4 sm:px-6 sm:py-5"
                      : "flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 sm:px-6 sm:py-5"
                  }
                >
                  <div className="flex flex-col gap-0.5 leading-tight">
                    <span className={`bc-mono text-xs font-semibold uppercase tracking-[0.14em] ${eAtual ? "text-[#0b2a5c]/70" : "text-white/55"}`}>
                      {l.nome}
                      {eAtual ? " · preço agora" : encerrado ? " · encerrado" : ""}
                    </span>
                    <span className={`text-base ${eAtual ? "text-[#0b2a5c]" : "text-white/70"}`}>
                      até {l.ate}
                      {l.obs ? ` (${l.obs})` : ""}
                    </span>
                  </div>
                  <span
                    className={`bc-display text-3xl font-semibold tracking-tight sm:text-4xl ${eAtual ? "text-[#0b2a5c]" : "text-white/45"} ${encerrado ? "line-through" : ""}`}
                  >
                    {l.preco}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        >
          {/* Branco sólido: o branco translúcido do hero fica acinzentado sobre o azul. */}
          <LeadCard className="mx-auto w-full max-w-md bg-white lg:mr-0" />
        </motion.div>
      </div>
    </section>
  );
};

export default Precos;
