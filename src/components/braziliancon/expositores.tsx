"use client";
// Copiado de shadcn-space/radix/blocks/logo-cloud-08/logo-cloud.tsx (Logo Cloud 08 - Trusted Insurance
// Partnerships), pedido do dono (17/10/2026), logo abaixo dos palestrantes. Trocou o conteúdo: o título e o
// texto do evento e os logos de todos os expositores (os mesmos da faixa do topo, brands-marquee.tsx), em 4
// colunas no computador como no bloco (pedido do dono, 18/10/2026). Cada logo abre um modal com o expositor.
// Cards brancos com borda leve, não o cinza do bloco (pedido do dono, 18/10/2026).

import { useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { motion, useInView } from "motion/react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { marcasDaVisita, badgeClasses, type Brand } from "./brands-marquee";

const LogoCloud08 = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const [aberto, setAberto] = useState<Brand | null>(null);
  // Sem os expositores escondidos para a origem do link (brands-marquee.tsx, OCULTOS_POR_ORIGEM).
  const marcas = useMemo(marcasDaVisita, []);

  return (
    <section
      id="expositores"
      ref={sectionRef}
      aria-labelledby="expositores-titulo"
      className="lg:py-16 sm:py-12 py-10 relative overflow-hidden scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto xl:px-16 lg:px-8 px-4 flex flex-col gap-8 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
        >
          <h3
            id="expositores-titulo"
            className="bc-display text-3xl font-semibold uppercase leading-tight tracking-[0.06em] text-[#0b2a5c] md:text-4xl max-w-116.5"
          >
            Expositores e Apoiadores
          </h3>
          <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-116.5">
            Espaço aberto para networking, degustações, demonstrações e contato direto com os expositores.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {marcas.map((item, index) => (
            <motion.button
              type="button"
              key={item.name}
              onClick={() => setAberto(item)}
              aria-label={`Ver informações de ${item.name}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
              transition={{
                duration: 0.4,
                delay: 0.15 + index * 0.06,
                ease: "easeOut",
              }}
              className="relative bg-white border border-[#0b2a5c]/10 shadow-xs flex cursor-pointer items-center justify-center rounded-2xl h-22.5 sm:h-35 px-6 transition-shadow hover:shadow-md"
            >
              <img src={item.image} alt={item.name} className={cn("max-h-8 lg:max-h-11 w-auto max-w-full object-contain", item.cloudClassName)} />
              {item.badge && <span aria-hidden="true" className={cn(badgeClasses, "right-2 top-2")}>{item.badge}</span>}
            </motion.button>
          ))}
        </div>
      </div>

      <Dialog open={!!aberto} onOpenChange={(v) => !v && setAberto(null)}>
        {/* bc-theme: o modal abre fora da página (portal) e precisa das cores e fontes do evento. */}
        <DialogContent className="bc-theme max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {aberto && (
            <div className="flex flex-col gap-5">
              <div className="flex h-24 items-center justify-center rounded-2xl border border-[#0b2a5c]/10 bg-white px-6">
                <img src={aberto.image} alt={aberto.name} className={cn("max-h-14 w-auto max-w-full object-contain", aberto.cloudClassName)} />
              </div>
              <DialogHeader className="text-left">
                <DialogTitle className="bc-display text-2xl font-semibold uppercase tracking-[0.06em] text-[#0b2a5c]">
                  {aberto.titulo ?? aberto.name}
                </DialogTitle>
                <DialogDescription className="text-base">{aberto.slogan ?? "Expositor do Brazilian Conference"}</DialogDescription>
              </DialogHeader>
              {aberto.info?.length ? (
                aberto.info.map((paragrafo) => (
                  <p key={paragrafo.slice(0, 40)} className="text-base font-light leading-relaxed text-[#0b2a5c]/85">
                    {paragrafo}
                  </p>
                ))
              ) : (
                <p className="text-base font-light text-muted-foreground">Mais informações em breve.</p>
              )}
              {aberto.oferta && (
                <div className="rounded-2xl border border-[#0b2a5c]/15 bg-[#0b2a5c]/5 p-4">
                  <span className={cn(badgeClasses, "static inline-block")}>Oferta</span>
                  <p className="mt-2 text-base font-medium leading-relaxed text-[#0b2a5c]">{aberto.oferta}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default LogoCloud08;
