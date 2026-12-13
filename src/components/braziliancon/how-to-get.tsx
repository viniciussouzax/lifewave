// Seção "Local do evento" no mesmo bloco do "Sobre o evento" (Feature 21 do Shadcn Space),
// com as informações do local à esquerda e a foto da MUST University à direita.
import { motion } from "motion/react";
import { MapPin, Navigation } from "lucide-react";
import photo from "./assets/sobre-evento.webp?url";
import mustLogo from "./assets/logo-must.webp?url";
import { event } from "./data";

// Também usado no modal "MUST University" (details.tsx).
export const MAPS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent("MUST University, 70 SW 10th St, Deerfield Beach, FL 33441");

const items = [
  { icon: MapPin, title: event.venue, description: event.address },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const fadeLeft = {
  hidden: { opacity: 0, x: -30 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const fadeRight = {
  hidden: { opacity: 0, x: 30 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

export default function HowToGet() {
  return (
    <section aria-labelledby="local-do-evento" className="overflow-x-clip bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Coluna da direita: foto da MUST University (zoom de 20% ancorado embaixo) */}
          <motion.div
            className="relative order-2 lg:order-3 lg:col-span-5"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeRight}
          >
            <div className="aspect-[8/7] w-full overflow-hidden rounded-2xl">
              <img
                src={photo}
                alt="Fachada da MUST University, em Deerfield Beach"
                width={1360}
                height={1020}
                className="h-full w-full origin-bottom scale-120 object-cover object-bottom"
              />
            </div>
          </motion.div>
          <div className="hidden lg:order-2 lg:col-span-1 lg:block" />

          {/* Coluna da esquerda: informações do local */}
          <motion.div
            className="order-1 flex flex-col gap-10 lg:order-1 lg:col-span-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <motion.h2
              id="local-do-evento"
              variants={fadeUp}
              className="bc-display text-3xl font-semibold uppercase leading-tight tracking-[0.06em] text-[#0b2a5c] md:text-4xl"
            >
              Local do evento
            </motion.h2>

            {/* Logo da MUST e descrição com 20px entre elas */}
            <motion.div variants={fadeUp} className="flex flex-col items-start gap-5 text-left">
              <img src={mustLogo} alt="MUST University" width={308} height={120} className="h-auto w-44 sm:w-52" />
              <div className="flex flex-col gap-1">
                <p className="text-lg font-medium text-[#0b2a5c] sm:text-xl">Master&apos;s &amp; Doctorate Degrees.</p>
                <p className="text-lg font-light leading-relaxed text-[#0b2a5c]/85 sm:text-xl">
                  A MUST University é uma instituição de ensino americana que atende estudantes do mundo todo
                  e está presente em mais de 15 países.
                </p>
              </div>
            </motion.div>

            <motion.div className="flex flex-col gap-8" variants={stagger}>
              {items.map(({ icon: Icon, title, description }) => (
                <motion.div key={title} variants={fadeLeft} className="flex items-start gap-4">
                  <div className="shrink-0 rounded-xl border border-border bg-white p-3">
                    <Icon className="size-6 text-[#0b2a5c]" strokeWidth={1.5} />
                  </div>
                  <div className="flex flex-col gap-1 pt-1">
                    <p className="text-lg font-medium text-[#0b2a5c]">{title}</p>
                    <p className="text-base text-muted-foreground">{description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Botão discreto que abre a rota no Google Maps */}
            <motion.a
              variants={fadeUp}
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="-mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#0b2a5c]/20 px-4 py-2 text-sm font-medium text-[#0b2a5c] transition-colors hover:bg-[#0b2a5c]/5"
            >
              <Navigation className="size-4" strokeWidth={1.75} />
              Como chegar
            </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
