// Copiado de shadcn-space/radix/blocks/hero-45/hero.tsx e ajustado para o evento:
// céu azul no PrismFilm, prisma suave, números do evento e expositores no marquee.
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PrismBackground from "@/components/ui/prism-background";
import { event, VIDEOASK_URL } from "./data";
// Logo atual. As anteriores continuam em ./assets (logo.png, logo-novo.png, logo-captura.png, logo-downloads.png) para reverter.
import logo from "./assets/logo-group35.png?url";
import Countdown from "./countdown";
import logoLifewave from "./assets/logos/lifewave.png?url";

const easeOut = [0.21, 0.47, 0.32, 0.98] as const;
export default function Hero() {
  return (
    <section className="relative w-full">
      <div className="relative flex w-full flex-col overflow-hidden">
        {/* Fundo animado + luz suave atrás do texto */}
        <PrismBackground />

        {/* A logo fica dentro da coluna dos textos, sem a faixa de nav (pedido do dono, 26/10/2026): o topo
            ganhou o respiro que era da nav (pt-6/pt-8) e, no computador, as duas colunas têm o meio alinhado. */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-center gap-12 px-6 pt-6 pb-16 sm:px-10 sm:pt-8 lg:px-12 lg:pb-24">
          <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-14">
          <div className="flex min-w-0 flex-col items-start gap-7 text-left">
            {/* Logo: no celular centralizada e larga; no computador à esquerda. A margem soma ao gap-7 para manter a
                distância de antes até a data (40/48/56px). */}
            <a href="#" aria-label="Brazilian Conference" className="mx-auto mb-3 block w-4/5 shrink-0 sm:mb-5 md:mx-0 md:inline-block md:w-auto lg:mb-7">
              <img src={logo} alt="Brazilian Conference" className="h-auto w-full md:w-[154px] lg:w-[181px]" />
            </a>
            {/* Selo de data copiado de shadcn-space/radix/card/card-24.tsx */}
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.25 }}
                className="bc-mono flex w-12 shrink-0 flex-col items-center overflow-hidden rounded-lg bg-white shadow-sm"
              >
                <span className="w-full bg-[#0b2a5c] py-0.5 text-center text-[12px] leading-tight font-semibold tracking-wide text-white">
                  NOV
                </span>
                <span className="py-1.5 text-[24px] font-bold leading-none text-[#0b2a5c]">07</span>
              </motion.div>
              <motion.p
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: easeOut, delay: 0.35 }}
                className="bc-mono flex flex-col text-[15.6px] leading-snug font-normal text-[#0b2a5c] sm:text-base"
              >
                <span>{event.time}</span>
                <span>{event.venue}, Deerfield Beach</span>
              </motion.p>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: easeOut, delay: 0.1 }}
              className="bc-display max-w-3xl text-[2.5rem] font-semibold uppercase leading-[1.02] tracking-[0.04em] text-balance text-[#0b2a5c] sm:text-6xl lg:text-6xl xl:text-7xl"
            >
              Longevidade <span className="whitespace-nowrap">&amp; vitalidade</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: easeOut, delay: 0.2 }}
              className="text-[17px] font-normal leading-snug text-[#0b2a5c]/85 sm:text-[21px] lg:text-[25px]"
            >
              E se uma nova perspectiva pudesse mudar o seu futuro?
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: easeOut, delay: 0.3 }}
              className="w-full md:w-auto"
            >
              <Countdown />
            </motion.div>

            {/* Patrocinador oficial abaixo do relógio (pedido do dono, 19/10/2026): a mesma logo da faixa, 20px
                mais longe do relógio (mt-5). */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: easeOut, delay: 0.4 }}
              className="mt-5 flex flex-col items-start gap-2"
            >
              <span className="bc-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#0b2a5c]/70 sm:text-xs">
                Patrocinador oficial
              </span>
              {/* A logo pintada na cor da headline (#0b2a5c), como a logo do webinar (webinar/logo.tsx): a imagem
                  fica invisível para dar o tamanho e o texto alternativo; por cima, a cor no formato dela. */}
              <span className="relative block">
                <img src={logoLifewave} alt="LifeWave" className="h-[64px] w-auto opacity-0 lg:h-[62px]" />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#0b2a5c]"
                  style={{ mask: `url(${logoLifewave}) center / contain no-repeat`, WebkitMask: `url(${logoLifewave}) center / contain no-repeat` }}
                />
              </span>
            </motion.div>

          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: easeOut, delay: 0.25 }}
          >
            {/* Vídeo do VideoAsk no lugar do formulário (que foi para a seção de preços, precos.tsx).
                O iframe segue o código de incorporar do VideoAsk: vertical, com câmera e microfone para a resposta. */}
            {/* Formato 1080x1440 (3:4). No computador ocupa a largura toda da coluna (26/10/2026). Sem fundo nem
                borda brancos: apareciam como uma linha branca em volta do vídeo (pedido do dono, 26/10/2026). */}
            <div className="mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-3xl lg:mr-0 lg:w-full lg:max-w-none shadow-[0_30px_60px_-30px_rgba(8,40,100,0.55)]">
              {VIDEOASK_URL ? (
                <iframe
                  src={VIDEOASK_URL}
                  title="Vídeo da Brazilian Conference"
                  allow="camera *; microphone *; autoplay *; encrypted-media *; fullscreen *; display-capture *;"
                  // shortcut: 44px mais alto que a moldura para esconder a faixa "Powered by videoask" embaixo;
                  // se o VideoAsk mudar a faixa, ajustar aqui (o certo é tirar a marca no plano pago).
                  className="h-[calc(100%+44px)] w-full border-0"
                />
              ) : (
                <div className="flex size-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
                  Vídeo do VideoAsk aqui
                </div>
              )}
            </div>

            {/* Botão que desce até a seção de preços (precos.tsx), pedido do dono (23/10/2026). Mesmo botão
                com seta do CTA do fim da página (cta.tsx). Abaixo do vídeo, com a mesma largura dele. */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: easeOut, delay: 0.35 }}
              className="mx-auto mt-6 flex w-full max-w-sm justify-center lg:mr-0 lg:w-full lg:max-w-none"
            >
              <Button
                asChild
                className="group relative h-12 w-full cursor-pointer overflow-hidden rounded-full bg-[#0b2a5c] p-1 ps-6 pe-14 text-sm font-medium uppercase tracking-wider text-white transition-all duration-500 hover:bg-[#0b2a5c]/90 hover:ps-14 hover:pe-6"
              >
                <a
                  href="#precos"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById("precos")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  <span className="relative z-10 transition-all duration-500">Garantir meu ingresso</span>
                  <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-white text-[#0b2a5c] transition-all duration-500 group-hover:right-[calc(100%-44px)] group-hover:rotate-45">
                    <ArrowUpRight size={16} />
                  </span>
                </a>
              </Button>
            </motion.div>
          </motion.div>
          </div>

        </div>
      </div>

    </section>
  );
}
