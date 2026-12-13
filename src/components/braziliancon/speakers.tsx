// Copiado de shadcn-space/radix/blocks/gallery-02/gallery.tsx (Gallery 02 - Featured Gallery), pedido do
// dono (17/10/2026), no lugar do Team 03. O carrossel é o do bloco; trocou só o conteúdo: título → nome,
// @handle → especialidade, sem duração nem nota (não se aplicam), o selo branco vira "Ver bio" e o card
// abre o modal com os dados do palestrante em vez do link vazio. Acima, o título da seção (#palestrantes,
// para onde o card "Palestrantes" do topo leva). Sem foto ainda, o card mostra o fundo azul do evento.
import { ArrowUpRight, Mic } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import AutoScroll from "embla-carousel-auto-scroll";
import { palestrantes, speakers, type Speaker } from "./data";

// Lugares que faltarem para 5 viram cards "Em breve" (não abrem modal).
const EM_BREVE: Speaker = { name: "Em breve", role: "Palestrante a confirmar" };

/**
 * A mesma seção serve para o painel dos profissionais da saúde e para os palestrantes (21/10/2026):
 * muda só o id, o título e a lista.
 */
const SecaoDePalestrantes = ({ id, titulo, lista, fundo = "bg-white" }: { id: string; titulo: string; lista: Speaker[]; fundo?: string }) => {
  const [aberto, setAberto] = useState<Speaker | null>(null);
  const cards = [...lista, ...Array.from({ length: Math.max(0, 5 - lista.length) }, () => EM_BREVE)];
  // O carrossel em loop precisa de mais cards do que cabem na tela: a lista vai duas vezes.
  const masterclasses = [...cards, ...cards].map((s, i) => ({ id: i, speaker: s }));
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={`scroll-mt-20 overflow-hidden ${fundo}`}>
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-8 lg:pt-16">
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="flex flex-col gap-4"
        >
          <h2
            id={`${id}-titulo`}
            className="bc-display text-3xl font-semibold uppercase leading-tight tracking-[0.06em] text-[#0b2a5c] md:text-4xl"
          >
            {titulo}
          </h2>
        </motion.div>
      </div>

      <div className="lg:py-20 sm:py-16 py-8 w-full">
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          plugins={[
            AutoScroll({
              speed: 1,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]}
          className="w-full"
        >
          <CarouselContent className="-ml-6">
            {masterclasses.map(({ id, speaker }) => (
              <CarouselItem key={id} className="group pl-6 basis-auto flex-none">
                <button
                  type="button"
                  onClick={() => speaker !== EM_BREVE && setAberto(speaker)}
                  disabled={speaker === EM_BREVE}
                  aria-label={speaker === EM_BREVE ? "Palestrante a confirmar" : `Ver os dados de ${speaker.name}`}
                  className="relative block w-sm aspect-368/420 max-w-[calc(100vw-3rem)] cursor-pointer rounded-3xl overflow-hidden bg-[#0b2a5c]"
                >
                  {speaker.photo ? (
                    <img
                      src={speaker.photo}
                      alt={speaker.name}
                      className="rounded-3xl w-full h-full object-cover object-top group-hover:scale-110 transition-all duration-500"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/25">
                      <Mic className="size-16" strokeWidth={1} />
                    </div>
                  )}
                  {/* Sombra na base para o nome em branco ler sobre qualquer foto. */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

                  {/* "Ver bio" no topo; nome e especialidade na base da foto (pedido do dono, 18/10/2026). */}
                  <div className="absolute top-0 left-0 right-0 px-6 py-5 w-full h-full flex flex-col items-end justify-between">
                    {speaker === EM_BREVE ? <span /> : (
                      <div className="w-fit flex items-center gap-1.5 py-0.5 px-2 bg-white rounded-full">
                        <ArrowUpRight size={16} className="text-[#0b2a5c]" />
                        <span className="text-sm font-medium text-gray-950">Ver bio</span>
                      </div>
                    )}
                    <div className="flex items-end justify-between gap-3 w-full">
                      <div className="text-left">
                        <p className="text-white font-medium">{speaker.name}</p>
                        <span className="text-white/70">{speaker.role}</span>
                      </div>
                    </div>
                  </div>
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>

      <Dialog open={!!aberto} onOpenChange={(v) => !v && setAberto(null)}>
        {/* bc-theme: o modal abre fora da página (portal) e precisa das cores e fontes do evento. */}
        <DialogContent className="bc-theme max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          {aberto && (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {aberto.photo && (
                <img src={aberto.photo} alt={aberto.name} className="aspect-[3/4] w-40 shrink-0 rounded-xl object-cover object-top" />
              )}
              <DialogHeader className="text-left">
                <DialogTitle className="bc-display text-2xl font-semibold uppercase tracking-[0.06em] text-[#0b2a5c]">
                  {aberto.name}
                </DialogTitle>
                {aberto.credentials && (
                  <p className="bc-mono text-sm tracking-wide text-[#0b2a5c]/70">{aberto.credentials}</p>
                )}
                <DialogDescription className="text-base font-medium text-[#0b2a5c]/80">{aberto.role}</DialogDescription>
                {aberto.bio?.map((paragrafo) => (
                  <p key={paragrafo.slice(0, 40)} className="pt-2 text-base font-light leading-relaxed text-[#0b2a5c]/85">
                    {paragrafo}
                  </p>
                ))}
              </DialogHeader>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

// O painel dos profissionais da saúde: #palestrantes, para onde leva o card "Painel profissionais da saúde"
// do topo (título pedido pelo dono em 19/10/2026). Fundo da página, o mesmo dos 3 cards (21/10/2026).
const Speakers = () => <SecaoDePalestrantes id="palestrantes" titulo="Painel dos profissionais da área de saúde" lista={speakers} fundo="bg-transparent" />;

/** Os palestrantes do evento (21/10/2026), logo abaixo do painel. */
export const Palestrantes = () => <SecaoDePalestrantes id="palestrantes-evento" titulo="Palestrantes" lista={palestrantes} />;

export default Speakers;
