// Contagem regressiva do Brazilian Conference (countdown.tsx), com o alvo vindo por prop:
// a próxima sessão escolhida, em vez da data fixa do evento. No zero, vira o selo "Ao vivo".
import { useEffect, useState } from "react";
import NumberFlow, { NumberFlowGroup } from "@number-flow/react";

const formatCountdown = (ms: number) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
};

const TimeSegment = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center">
    <NumberFlow
      value={value}
      format={{ minimumIntegerDigits: 2 }}
      className="bc-countdown text-[22px] font-semibold leading-none text-[#0b2a5c] md:text-[24px]"
    />
    <span className="bc-countdown mt-1 text-[12px] uppercase tracking-wide text-[#0b2a5c]/70">{label}</span>
  </div>
);

const Separator = () => (
  <span aria-hidden="true" className="bc-countdown pb-[9px] text-[14px] leading-none text-[#0b2a5c]/40 md:pb-3 md:text-[19px]">
    :
  </span>
);

/**
 * O selo "Ao vivo · acontecendo agora", com o ponto vermelho pulsando: aparece quando a sessão
 * começa (na página de inscrição, por 1 minuto; depois o relógio passa para a sessão seguinte).
 */
export function AoVivo({ className = "" }: { className?: string }) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2.5 rounded-full bg-[#0b2a5c] px-4 py-2 text-[13px] font-semibold uppercase tracking-wider text-white shadow-[0_0_0_0_rgba(239,68,68,0.6)] motion-safe:animate-[ao-vivo_1.6s_ease-out_infinite] md:text-[14px] ${className}`}
    >
      <span className="relative flex size-2.5" aria-hidden="true">
        <span className="absolute inline-flex size-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping" />
        <span className="relative inline-flex size-2.5 rounded-full bg-red-500" />
      </span>
      Ao vivo · acontecendo agora
    </span>
  );
}

/** `noZero`: o que aparece quando a contagem acaba, no lugar do selo "Ao vivo" (a sala de espera usa um texto). */
export default function Countdown({ target, className = "", noZero }: { target: Date; className?: string; noZero?: React.ReactNode }) {
  const [remainingMs, setRemainingMs] = useState(() => target.getTime() - Date.now());

  useEffect(() => {
    setRemainingMs(target.getTime() - Date.now());
    const interval = setInterval(() => setRemainingMs(target.getTime() - Date.now()), 1000);
    return () => clearInterval(interval);
  }, [target]);

  if (remainingMs <= 0) return noZero ?? <AoVivo className={className} />;

  const { days, hours, minutes, seconds } = formatCountdown(remainingMs);

  return (
    <div className={`flex w-full items-center md:w-auto ${className}`} role="timer" aria-label="Tempo até a apresentação">
      <NumberFlowGroup>
        <div className="flex items-start gap-[9px] md:gap-1.5">
          <TimeSegment value={days} label="dias" />
          <Separator />
          <TimeSegment value={hours} label="horas" />
          <Separator />
          <TimeSegment value={minutes} label="min" />
          <Separator />
          <TimeSegment value={seconds} label="seg" />
        </div>
      </NumberFlowGroup>
    </div>
  );
}
