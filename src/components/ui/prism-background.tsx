// Fundo animado do hero (PrismFilm + luz suave para o texto escuro), reaproveitado em outras seções
// para manter o mesmo efeito, cores e velocidade em todo lugar.
import PrismFilm from "@/components/ui/PrismFilm";

export default function PrismBackground({
  light = "radial-gradient(ellipse 55% 60% at 28% 42%, rgba(236,246,255,0.82) 0%, rgba(236,246,255,0.5) 45%, rgba(236,246,255,0) 75%)",
}: {
  /** Gradiente da luz suave atrás do texto; muda conforme onde o texto fica na seção. */
  light?: string;
}) {
  return (
    <>
      <PrismFilm
        background="#1a73eb"
        color1="#66b8ff"
        color2="#dbeeff"
        speed={34}
        size={140}
        angle={-28}
        split={16}
        hover={60}
        reach={320}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: light }} />
    </>
  );
}
