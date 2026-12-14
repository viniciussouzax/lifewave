// Contagem regressiva copiada de shadcn-space/radix/blocks/announcement-bar-04 (TimeSegment + NumberFlow)
// e ajustada: conta até o início do evento, transparente e em azul-marinho.
import { useEffect, useState } from "react";
import NumberFlow, { NumberFlowGroup } from "@number-flow/react";
import { EVENT_START } from "./data";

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
    <span className="bc-countdown mt-[3px] text-[7px] uppercase tracking-wide text-[#0b2a5c]/70 md:mt-1 md:text-[10px]">{label}</span>
  </div>
);

const Separator = () => (
  <span aria-hidden="true" className="bc-countdown pb-[9px] text-[14px] leading-none text-[#0b2a5c]/40 md:pb-3 md:text-[19px]">
    :
  </span>
);

export default function Countdown() {
  const [remainingMs, setRemainingMs] = useState(() => EVENT_START.getTime() - Date.now());

  useEffect(() => {
    const interval = setInterval(() => setRemainingMs(EVENT_START.getTime() - Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (remainingMs <= 0) {
    return (
      <span className="rounded-full bg-[#0b2a5c] px-3 py-1 text-xs font-medium text-white sm:text-sm">
        Acontecendo agora
      </span>
    );
  }

  const { days, hours, minutes, seconds } = formatCountdown(remainingMs);

  return (
    <div className="flex w-full items-center md:w-auto" role="timer" aria-label="Tempo até o evento">
      <NumberFlowGroup>
        {/* No celular tudo 25% menor que antes (números 29→22px, rótulos 9→7px, espaços 12→9px). */}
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
