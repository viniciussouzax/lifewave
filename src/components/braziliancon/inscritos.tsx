// A lista de inscritos da conferência mora no Post Master desde 21/10/2026 (base única, pedido do
// dono): este endereço antigo (/inscritos#k=<chave>) só leva para a lista de lá, com a MESMA chave.
// A chave segue no fragmento (#), que o navegador não manda a servidor nenhum.
import { useEffect } from "react";
import { event } from "./data";

/** A lista da campanha Brazilian Conference no Post Master (lista-publica.ts). */
export const LISTA_NO_POSTMASTER = "https://app.empreendedor.us/lista/b2847d38-4810-4c01-88c8-6906b6bc9bc9";

const Inscritos = () => {
  useEffect(() => {
    window.location.replace(`${LISTA_NO_POSTMASTER}${window.location.hash}`);
  }, []);
  return (
    <div className="bc-theme min-h-svh">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-14 sm:px-6">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{event.name}</p>
        <p className="font-light text-muted-foreground">
          Abrindo a lista de inscritos…{" "}
          <a className="text-primary underline-offset-4 hover:underline" href={LISTA_NO_POSTMASTER}>Se não abrir, clique aqui.</a>
        </p>
      </div>
    </div>
  );
};

export default Inscritos;
