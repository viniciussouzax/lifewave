// Copiado de shadcn-space/radix/blocks/cta-07/cta.tsx (CTA 07 - Centered CTA Banner) e ajustado:
// textos do evento, luz suave em azul/dourado e botão levando ao formulário de inscrição.
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PrismBackground from "@/components/ui/prism-background";
import logo from "./assets/logo-group35.png?url";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

const CTA = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Mesmo fundo animado do hero, com a luz centralizada atrás do texto */}
      <PrismBackground light="radial-gradient(ellipse 60% 70% at 50% 50%, rgba(236,246,255,0.85) 0%, rgba(236,246,255,0.5) 45%, rgba(236,246,255,0) 78%)" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8 lg:px-16">
        <div className="flex flex-col items-center justify-center gap-6 py-20 text-center lg:py-28">
          <motion.div
            className="flex flex-col items-center gap-5"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp}>
              <img src={logo} alt="Brazilian Conference, 1ª edição" className="h-auto w-56 sm:w-72 lg:w-80" />
            </motion.h2>
            <motion.p variants={fadeUp} className="max-w-xl text-lg font-light text-[#0b2a5c]/85">
              Venha viver um dia de conexões e descobertas sobre longevidade e vitalidade.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.25 }}
          >
            <Button
              asChild
              className="group relative h-12 w-fit cursor-pointer overflow-hidden rounded-full bg-[#0b2a5c] p-1 ps-6 pe-14 text-sm font-medium uppercase tracking-wider text-white transition-all duration-500 hover:bg-[#0b2a5c]/90 hover:ps-14 hover:pe-6"
            >
              <a
                href="#inscricao"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("inscricao")?.scrollIntoView({ behavior: "smooth", block: "center" });
                  document.getElementById("lead-name")?.focus({ preventScroll: true });
                }}
              >
                <span className="relative z-10 transition-all duration-500">Quero participar</span>
                <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-white text-[#0b2a5c] transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
