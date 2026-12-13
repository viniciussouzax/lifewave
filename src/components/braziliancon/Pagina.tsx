import Hero from "./hero";
import BrandsMarquee from "./brands-marquee";
import Details from "./details";
import About from "./about";
import Speakers, { Palestrantes } from "./speakers";
import Expositores from "./expositores";
import Precos from "./precos";
import HowToGet from "./how-to-get";
import CTA from "./cta";
import Footer from "./footer";
import { origemAtual } from "@/components/apresentacao/data";
import { loadTracking } from "@/lib/track";
import { prepararTurnstile } from "@/lib/turnstileNavegador";

loadTracking();
// Guarda o código de quem divulgou já na chegada: o formulário manda o que estiver guardado.
origemAtual();
void prepararTurnstile().catch(() => {});

function App() {
  return (
    <div className="bc-theme min-h-svh">
      <main>
        <Hero />
        <BrandsMarquee />
        <Details />
        <About />
        <Speakers />
        <Palestrantes />
        <Expositores />
        <Precos />
        <HowToGet />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

export default App;
