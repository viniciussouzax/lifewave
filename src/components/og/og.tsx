// IMAGENS DE COMPARTILHAMENTO (og:image, 1200x630): o que aparece quando o link é colado no
// WhatsApp, Facebook, Instagram, LinkedIn… Pedido do dono (18/10/2026): toda página com imagem, uma
// ARTE com a HEADLINE DA PRÓPRIA PÁGINA (sem frase inventada e sem print), no visual do hero.
//   /og?p=conference                      → Brazilian Conference (o texto do hero do evento)
//   /og?p=webinar                         → a apresentação (home)
//   /og?p=pagina&titulo=…&endereco=…      → qualquer outra página: o H1 dela e o endereço
// Fotografada por scripts/gerar-og.mjs. Tamanhos em estilo direto (px fixos): é uma foto de tamanho fixo.
import type { CSSProperties, ReactNode } from "react";
import PrismFilm from "@/components/ui/PrismFilm";
import logoConference from "@/components/braziliancon/assets/logo-group35.png?url";
import { event } from "@/components/braziliancon/data";
import logoBrandPartner from "@/components/apresentacao/assets/logo-brandpartner.png?url";
import { webinar } from "@/components/apresentacao/data";

const W = 1200;
const H = 630;
const AZUL = "#0b2a5c";

const titulo = (tamanho: number, largura?: number): CSSProperties => ({
  color: AZUL, fontSize: tamanho, lineHeight: 1, letterSpacing: "0.03em", fontWeight: 600, textTransform: "uppercase", maxWidth: largura, margin: 0,
});

function Fundo({ conference }: { conference?: boolean }) {
  return (
    <>
      {conference ? (
        <PrismFilm background="#1f7ae8" color1="#7cc4ff" color2="#e6f4ff" speed={30} size={140} angle={-28} split={12} hover={0} reach={320} />
      ) : (
        <PrismFilm background="#1a73eb" color1="#66b8ff" color2="#dbeeff" speed={34} size={140} angle={-28} split={16} hover={0} reach={320} />
      )}
      {/* Luz suave atrás do texto, à esquerda, como no hero. */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 70% 85% at 30% 50%, rgba(236,246,255,0.9) 0%, rgba(236,246,255,0.55) 45%, rgba(236,246,255,0) 80%)" }}
      />
    </>
  );
}

/** A logo da Brand Partner pintada no azul do título (como em webinar/logo.tsx). */
function LogoBrandPartner({ largura }: { largura: number }) {
  const mascara = `url(${logoBrandPartner}) center / contain no-repeat`;
  return (
    <span style={{ position: "relative", display: "block", width: largura }}>
      <img src={logoBrandPartner} alt="" style={{ display: "block", width: "100%", height: "auto", opacity: 0 }} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: AZUL, mask: mascara, WebkitMask: mascara }} />
    </span>
  );
}

function Quadro({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", padding: "60px 72px", boxSizing: "border-box" }}>
      {children}
    </div>
  );
}

function Conference() {
  return (
    <Quadro>
      <img src={logoConference} alt="" style={{ width: 260, height: "auto" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <h1 className="bc-display" style={titulo(92)}>
          Longevidade
          <br />
          &amp; Vitalidade
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div className="bc-mono" style={{ width: 84, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", overflow: "hidden", borderRadius: 16, background: "#fff", boxShadow: "0 8px 20px rgba(11,42,92,0.18)" }}>
            <span style={{ width: "100%", textAlign: "center", padding: "5px 0", fontSize: 17, fontWeight: 600, letterSpacing: "0.05em", color: "#fff", background: AZUL }}>NOV</span>
            <span style={{ padding: "9px 0", fontSize: 36, fontWeight: 700, lineHeight: 1, color: AZUL }}>07</span>
          </div>
          <p className="bc-mono" style={{ margin: 0, fontSize: 24, lineHeight: 1.4, color: AZUL }}>
            Sábado · {event.time}
            <br />
            {event.venue}, Deerfield Beach (FL)
          </p>
        </div>
      </div>
    </Quadro>
  );
}

function Webinar() {
  return (
    <Quadro>
      <LogoBrandPartner largura={220} />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <p className="bc-mono" style={{ margin: 0, fontSize: 22, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: AZUL }}>
          Apresentação {webinar.eyebrow.toLowerCase()}
        </p>
        <h1 className="bc-display" style={titulo(80, 940)}>{webinar.title}</h1>
        <ul style={{ display: "flex", flexWrap: "wrap", gap: 12, listStyle: "none", margin: 0, padding: 0 }}>
          {webinar.tags.map((tag) => (
            <li key={tag} style={{ borderRadius: 999, border: "1px solid rgba(11,42,92,0.25)", background: "rgba(255,255,255,0.75)", padding: "7px 20px", fontSize: 20, fontWeight: 500, color: AZUL }}>
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </Quadro>
  );
}

/** Qualquer outra página: a headline (H1) dela, como está na página, e o endereço. */
function Pagina({ texto, endereco }: { texto: string; endereco: string }) {
  // Headline curta fica grande; a longa diminui para caber em até três linhas.
  const tamanho = texto.length <= 18 ? 96 : texto.length <= 34 ? 84 : 72;
  return (
    <Quadro>
      <LogoBrandPartner largura={220} />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <h1 className="bc-display" style={titulo(tamanho, 980)}>{texto}</h1>
        <p className="bc-mono" style={{ margin: 0, fontSize: 24, color: AZUL }}>{endereco}</p>
      </div>
    </Quadro>
  );
}

export default function Og() {
  const q = new URLSearchParams(location.search);
  const p = q.get("p") ?? "conference";
  return (
    <div className="bc-theme" data-og={p} style={{ position: "relative", overflow: "hidden", width: W, height: H }}>
      <Fundo conference={p === "conference"} />
      {p === "webinar" ? (
        <Webinar />
      ) : p === "pagina" ? (
        <Pagina texto={q.get("titulo") ?? ""} endereco={q.get("endereco") ?? "brandpartner.team"} />
      ) : (
        <Conference />
      )}
    </div>
  );
}
