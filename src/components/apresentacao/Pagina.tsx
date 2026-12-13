import Hero from "./hero";
import Footer from "./footer";
import { loadTracking } from "@/lib/track";
import { adiantarComprovante } from "@/lib/turnstileNavegador";
import { origemAtual, pidAtual } from "./data";

loadTracking();
// Guarda o código de quem divulgou já na chegada (data.ts): ele não depende mais da query no envio.
origemAtual();
// O código da pessoa que veio no link fica guardado já na chegada (o link identifica, o aparelho confirma).
pidAtual();
// O comprovante do Turnstile já sai na chegada: o clique em "Quero participar" não espera por ele.
adiantarComprovante();

function App() {
  return (
    <div className="bc-theme">
      {/* O hero ocupa a tela inteira e o rodapé fica dentro dele, sobre o mesmo fundo. */}
      <Hero rodape={<Footer />} />
    </div>
  );
}

export default App;
