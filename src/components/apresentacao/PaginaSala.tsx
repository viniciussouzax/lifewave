import { loadTracking } from "@/lib/track";
import Footer from "./footer";
import SalaDeEspera from "./sala";

loadTracking();

export default function PaginaSala() {
  return (
    <div className="bc-theme">
      <SalaDeEspera rodape={<Footer />} />
    </div>
  );
}
