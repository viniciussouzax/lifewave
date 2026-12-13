// Copiado de shadcn-space/radix/blocks/contact-07/contact.tsx e ajustado para o evento:
// só o card do formulário (nome, telefone e e-mail), usado dentro do hero;
// após o envio, segue para a compra do ingresso no Luma.
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { LEAD_ENDPOINT, LUMA_URL, loteAtual } from "./data";
import { origemAtual } from "@/components/apresentacao/data";
import { comprovanteTurnstile } from "@/lib/turnstileNavegador";
import { PhoneInput, isValidPhoneNumber, paisDoAparelho } from "@/components/ui/phone-input";
import { track } from "@/lib/track";

interface LeadFormData {
  name: string;
  phone: string;
  email: string;
}

type LeadFormErrors = Partial<Record<keyof LeadFormData | "geral", string>>;

const EMPTY_FORM: LeadFormData = { name: "", phone: "", email: "" };

// O DDI começa no país do aparelho (fuso, depois idioma), como no formulário do webinar.
const PAIS_INICIAL = paisDoAparelho();

// O Luma preenche o checkout com name, email e phone_number vindos da URL
// (perguntas personalizadas, como "Convidada(o) por", não aceitam prefill).
function lumaUrlWith(data: LeadFormData) {
  const url = new URL(LUMA_URL);
  url.searchParams.set("name", data.name.trim());
  url.searchParams.set("email", data.email.trim());
  url.searchParams.set("phone_number", data.phone);
  return url.toString();
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

/**
 * `confirmacao`: depois de enviar, mostra o cartão "Falta só o ingresso" antes de abrir o Luma.
 * Desligado (padrão): vai direto para o Luma, sem mensagem — como na página da conferência (20/10/2026).
 */
const LeadCard = ({
  id = "inscricao",
  className,
  confirmacao = false,
}: {
  id?: string;
  className?: string;
  confirmacao?: boolean;
}) => {
  const [formData, setFormData] = useState<LeadFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<LeadFormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  // Onde a caixinha "não sou robô" do Turnstile aparece, se ele pedir (quase nunca): acima do botão.
  const areaTurnstile = useRef<HTMLDivElement>(null);
  // Gravar falhou duas vezes: o aviso aparece com o link para o Luma (a compra nunca fica presa aqui).
  const [lumaSemRegistro, setLumaSemRegistro] = useState<string | null>(null);

  // Voltou do Luma pelo botão "voltar" (página restaurada da memória): o botão sai do "Enviando…".
  useEffect(() => {
    const aoVoltar = (e: PageTransitionEvent) => e.persisted && setStatus("idle");
    window.addEventListener("pageshow", aoVoltar);
    return () => window.removeEventListener("pageshow", aoVoltar);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name as keyof LeadFormData] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = (data: LeadFormData): LeadFormErrors => {
    const nextErrors: LeadFormErrors = {};
    if (data.name.trim().split(/\s+/).length < 2) nextErrors.name = "Informe nome e sobrenome.";
    if (!data.phone) nextErrors.phone = "Informe seu telefone.";
    else if (!isValidPhoneNumber(data.phone)) nextErrors.phone = "Confira o número e o país (DDI).";
    if (!validateEmail(data.email.trim())) nextErrors.email = "Informe um e-mail válido.";
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(formData);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      document.getElementById(`lead-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");

    const lumaUrl = lumaUrlWith(formData);
    setLumaSemRegistro(null);

    // Grava antes de contar: o Lead só vai ao pixel e à API de Conversões quando a inscrição ficou
    // registrada (antes ia mesmo com o servidor recusando). Duas tentativas; 422 (dados recusados)
    // não adianta repetir. Sem endereço configurado (desenvolvimento local), segue como gravado.
    let gravou = !LEAD_ENDPOINT;
    for (let tentativa = 0; tentativa < 2 && !gravou; tentativa++) {
      try {
        // Um comprovante do Turnstile por tentativa (cada um vale uma vez): o worker confere.
        const turnstile = await comprovanteTurnstile(areaTurnstile.current);
        const res = await fetch(LEAD_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            turnstile,
            nome: formData.name.trim(),
            telefone: formData.phone, // E.164, ex.: +19545550100
            email: formData.email.trim(),
            origem: "pagina-captura",
            // O código de quem divulgou (links do postmaster: ?utm_source=r…), para o postmaster saber quem trouxe.
            utm: origemAtual(),
            data: new Date().toISOString(),
          }),
        });
        gravou = res.ok;
        if (res.status === 422) break;
      } catch (err) {
        console.warn("Falha ao enviar lead", err);
      }
    }
    if (!gravou) {
      setErrors({ geral: "Não conseguimos registrar seus dados agora. Tente de novo em instantes ou siga direto para o ingresso." });
      setLumaSemRegistro(lumaUrl);
      setStatus("idle");
      return;
    }

    // Lead no pixel e na API de Conversões (mesmo event_id; dados pessoais só vão ao servidor, que faz o hash).
    track("lead", { lead_source: "conference-form" }, {
      user: { name: formData.name.trim(), email: formData.email.trim(), phone: formData.phone },
    });

    // Sem confirmação, o botão fica em "Enviando…" só o instante para o pixel sair (o aviso ao
    // servidor vai com keepalive e sobrevive à troca de página); com ela, o cartão aparece antes.
    if (confirmacao) setStatus("done");
    setTimeout(() => {
      try {
        window.top!.location.href = lumaUrl;
      } catch {
        window.location.href = lumaUrl;
      }
    }, confirmacao ? 900 : 300);
  };

  return (
    <div
      id={id}
      className={cn(
        "flex scroll-mt-6 flex-col gap-6 rounded-2xl border border-white/60 bg-white/90 p-6 text-left shadow-[0_30px_60px_-30px_rgba(8,40,100,0.55)] backdrop-blur-md sm:p-8",
        className,
      )}
    >
      {status === "done" ? (
        <div className="flex flex-col gap-3 py-6" role="status">
          <p className="bc-display text-3xl font-light text-[#0b2a5c]">Falta só o ingresso</p>
          <p className="font-light text-muted-foreground">
            Inscrição recebida. Estamos abrindo a página de compra no Luma.
          </p>
          <a href={lumaUrlWith(formData)} className="font-normal text-primary underline-offset-4 hover:underline">
            Se não abrir, clique aqui para comprar o ingresso →
          </a>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <p className="bc-display text-3xl font-light text-[#0b2a5c]">Participe</p>
            <p className="text-sm font-light text-muted-foreground">
              Preencha seus dados e siga para a compra do ingresso.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-name" className="font-normal text-foreground">
                Nome completo
              </Label>
              <Input
                id="lead-name"
                name="name"
                autoComplete="name"
                placeholder="Seu nome e sobrenome"
                value={formData.name}
                onChange={handleChange}
                className="h-11 bg-white font-light shadow-xs"
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-email" className="font-normal text-foreground">
                E-mail
              </Label>
              <Input
                id="lead-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="voce@email.com"
                value={formData.email}
                onChange={handleChange}
                className="h-11 bg-white font-light shadow-xs"
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lead-phone" className="font-normal text-foreground">
                Telefone / WhatsApp
              </Label>
              <PhoneInput
                id="lead-phone"
                name="phone"
                autoComplete="tel"
                placeholder="Telefone / WhatsApp"
                defaultCountry={PAIS_INICIAL}
                semSeta
                exemploNoPlaceholder
                value={formData.phone}
                onChange={(phone) => {
                  setFormData((prev) => ({ ...prev, phone }));
                  setErrors((prev) => (prev.phone ? { ...prev, phone: undefined } : prev));
                }}
                aria-invalid={!!errors.phone}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>

            <div className="flex flex-col gap-3 pt-2">
              {errors.geral && (
                <p role="alert" className="text-center text-xs text-destructive">
                  {errors.geral}{" "}
                  {lumaSemRegistro && <a href={lumaSemRegistro} target="_top" className="underline">Seguir para o ingresso</a>}
                </p>
              )}
              <div ref={areaTurnstile} className="flex justify-center empty:hidden" />
              {/* Visual do botão com seta do hero-45, usado como envio do formulário */}
              <Button
                type="submit"
                disabled={status === "sending"}
                className="group relative h-12 w-full cursor-pointer overflow-hidden rounded-full bg-[#0b2a5c] p-0.5 ps-6 pe-14 text-sm font-normal uppercase tracking-wider text-white transition-all duration-500 hover:bg-[#0b2a5c]/90 hover:ps-14 hover:pe-6"
              >
                <span className="relative z-10 transition-all duration-500">
                  {status === "sending" ? "Enviando…" : `Ir para pagamento ${loteAtual().preco}`}
                </span>
                <span className="absolute right-1 flex size-10 items-center justify-center rounded-full bg-white text-[#0b2a5c] transition-all duration-500 group-hover:right-[calc(100%-44px)]">
                  <ArrowUpRight className="size-4" />
                </span>
              </Button>
              <p className="text-center text-xs font-light text-muted-foreground">
                {/* Escudo do lucide (o mesmo conjunto de ícones da página), no tom da frase. */}
                <ShieldCheck aria-hidden className="mr-1 inline size-3.5 -translate-y-px align-middle text-[#0b2a5c]/70" />
                Você será redirecionado(a) para a plataforma Luma, onde poderá concluir a compra do seu ingresso.
              </p>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default LeadCard;
