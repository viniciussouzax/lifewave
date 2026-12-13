// Copiado de shadcn-space/radix/blocks/feature-02 (index.tsx + feature.tsx) e ajustado para o evento.
// Os três cards (pedido do dono, 17/10/2026): Painel profissionais da saúde, Palestrantes e Expositores
// (Palestrantes entrou no lugar da MUST University em 21/10/2026 e foi para o meio; a MUST continua na
// seção "Local do evento"). Cada um leva à
// sua seção (#palestrantes, #expositores, #palestrantes-evento). O modal fica para um card que precise dele.
import { useState, type ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, Mic, Store, type LucideIcon, Heart } from "lucide-react";
import { motion } from "motion/react";

type Feature = {
  icon: LucideIcon;
  title: string;
  content: string;
  /** Abre um modal com o detalhe... */
  modal?: { title: string; description: string; body: ReactNode };
  /** ...ou leva a uma seção da página. */
  href?: string;
};

const featureData: Feature[] = [
  {
    icon: Heart,
    title: "Painel profissionais da saúde",
    content: "Especialistas em medicina e saúde integrativa compartilhando conhecimento sobre performance e longevidade.",
    href: "#palestrantes",
  },
  {
    icon: Mic,
    title: "Palestrantes",
    content: "Empreendedores e líderes do wellness compartilhando experiências sobre negócios, inovação e qualidade de vida.",
    href: "#palestrantes-evento",
  },
  {
    icon: Store,
    title: "Expositores",
    content: "Marcas de saúde, bem-estar e serviços, com demonstrações, degustações e contato direto.",
    href: "#expositores",
  },
];

const Details = () => {
  const [aberto, setAberto] = useState<string | null>(null);
  const atual = featureData.find((f) => f.title === aberto && f.modal);
  return (
    <section id="evento" className="relative scroll-mt-20 overflow-hidden">
      <div className="relative pt-12 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col gap-10 md:gap-16">
            <motion.div
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { staggerChildren: 0.1 } },
              }}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {featureData.map((value) => (
                <motion.div
                  key={value.title}
                  variants={{
                    hidden: { opacity: 0, y: 30, filter: "blur(4px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)" },
                  }}
                  transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
                >
                  <Card className="h-full border-t-4 border-t-transparent py-10 shadow-none transition-all duration-300 hover:border-t-primary hover:shadow-lg">
                    <CardContent className="flex h-full flex-col gap-6 px-8">
                      <value.icon className="size-8 text-primary" strokeWidth={1.1} />
                      <div className="flex flex-col gap-3">
                        <h3 className="bc-display text-xl font-light uppercase tracking-[0.18em]">
                          {value.title}
                        </h3>
                        <p className="text-base font-light text-muted-foreground">{value.content}</p>
                      </div>
                      {value.href ? (
                        <Button
                          asChild
                          variant="outline"
                          className="mt-auto w-fit rounded-full border-[#0b2a5c]/20 px-4 text-[#0b2a5c] hover:bg-[#0b2a5c]/5"
                        >
                          <a href={value.href}>
                            Saber mais <ArrowRight className="size-4" />
                          </a>
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          className="mt-auto w-fit cursor-pointer rounded-full border-[#0b2a5c]/20 px-4 text-[#0b2a5c] hover:bg-[#0b2a5c]/5"
                          onClick={() => setAberto(value.title)}
                        >
                          Saber mais <ArrowRight className="size-4" />
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      <Dialog open={!!atual} onOpenChange={(v) => !v && setAberto(null)}>
        {/* bc-theme: o modal abre fora da página (portal) e precisa das cores e fontes do evento. */}
        <DialogContent className="bc-theme max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          {atual?.modal && (
            <>
              <DialogHeader>
                <DialogTitle className="bc-display text-2xl font-light uppercase tracking-[0.14em] text-[#0b2a5c]">
                  {atual.modal.title}
                </DialogTitle>
                <DialogDescription>{atual.modal.description}</DialogDescription>
              </DialogHeader>
              {atual.modal.body}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Details;
