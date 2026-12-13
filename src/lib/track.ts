// Ponte com o tracking-kit: o script do navegador é servido pelo Worker de rastreamento
// (pixel da Meta + API de Conversões + dataLayer). Para testar com o Worker local:
// PUBLIC_TRACKING_SRC="http://127.0.0.1:8799/s.js?site=lifewave" npm run dev
const TRACKING_SRC: string =
  import.meta.env.PUBLIC_TRACKING_SRC ?? "https://edge.brandpartner.team/s.js?site=lifewave";

type TrackUser = { email?: string; phone?: string; name?: string };
type TrackOptions = { user?: TrackUser; server?: boolean; pixel?: boolean; turnstile?: string; eventId?: string };
type TrackFn = ((name: string, params?: Record<string, unknown>, opts?: TrackOptions) => string) & { id?: string };

declare global {
  interface Window {
    track?: TrackFn;
    trackq?: { push: (args: unknown[]) => unknown };
  }
}

export function loadTracking() {
  if (!TRACKING_SRC || document.querySelector("script[data-tracking-kit]")) return;
  const script = document.createElement("script");
  script.src = TRACKING_SRC;
  script.defer = true;
  script.dataset.trackingKit = "";
  document.head.appendChild(script);
}

// Funciona antes do script carregar: a chamada fica na fila e é enviada quando ele chegar.
export function track(name: string, params?: Record<string, unknown>, opts?: TrackOptions) {
  if (typeof window.track === "function") return window.track(name, params, opts);
  (window.trackq ??= [] as unknown[][]).push([name, params, opts]);
  return undefined;
}
