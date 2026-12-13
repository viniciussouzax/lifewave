// Campo de telefone com seletor de país (DDI), bandeira e busca, no estilo do intl-tel-input.
// Usa react-phone-number-input (libphonenumber) com o Popover + Command do shadcn.
// O valor sai em formato internacional E.164, por exemplo +19545550100.
// Opções: `semSeta` esconde a setinha do seletor; `exemploNoPlaceholder` mostra um número de
// exemplo do país escolhido (exemplos de celular da libphonenumber), trocando junto com o país.
import { forwardRef, useEffect, useRef, useState } from "react";
import * as RPNInput from "react-phone-number-input";
import { getExampleNumber } from "libphonenumber-js";
import exemplos from "libphonenumber-js/mobile/examples";
import flags from "react-phone-number-input/flags";
import pt from "react-phone-number-input/locale/pt.json";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Nomes curtos em português do Brasil ("Brasil", "Estados Unidos"); o pt.json da lib usa nomes oficiais longos.
const regionNames = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const labels: Record<string, string> = { ...pt };
for (const c of RPNInput.getCountries()) labels[c] = regionNames.of(c) ?? pt[c as keyof typeof pt];

// Países mais prováveis para o público do evento, no topo da lista.
const PINNED: RPNInput.Country[] = ["US", "BR"];

type PhoneInputProps = Omit<React.ComponentProps<"input">, "onChange" | "value" | "ref"> & {
  value: string;
  onChange: (value: string) => void;
  defaultCountry?: RPNInput.Country;
  semSeta?: boolean;
  exemploNoPlaceholder?: boolean;
};

const exemploDoPais = (c?: RPNInput.Country) => (c ? getExampleNumber(c, exemplos)?.formatNational() : undefined);

export function PhoneInput({ value, onChange, defaultCountry = "US", semSeta = false, exemploNoPlaceholder = false, className, placeholder, ...props }: PhoneInputProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pais, setPais] = useState<RPNInput.Country | undefined>(defaultCountry);
  // O país padrão pode chegar depois (detectado pelo IP): acompanha enquanto o número estiver vazio.
  useEffect(() => {
    if (!value) setPais(defaultCountry);
  }, [defaultCountry]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={rootRef} className={cn("flex", className)}>
    <RPNInput.default
      defaultCountry={defaultCountry}
      labels={labels}
      value={value || undefined}
      onChange={(v) => onChange(v ?? "")}
      flagComponent={FlagIcon}
      countrySelectComponent={CountrySelect}
      inputComponent={PhoneField}
      countrySelectProps={{ semSeta }}
      placeholder={exemploNoPlaceholder ? (exemploDoPais(pais) ?? placeholder) : placeholder}
      // Depois de escolher o país, leva o cursor direto para o número.
      onCountryChange={(c) => {
        setPais(c);
        setTimeout(() => rootRef.current?.querySelector("input")?.focus(), 0);
      }}
      className="flex w-full"
      {...props}
    />
    </div>
  );
}

const PhoneField = forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, ...props }, ref) => (
    <Input
      ref={ref}
      className={cn("h-11 rounded-s-none rounded-e-md bg-white font-light shadow-xs", className)}
      {...props}
    />
  ),
);
PhoneField.displayName = "PhoneField";

type CountryEntry = { label: string; value: RPNInput.Country | undefined };

type CountrySelectProps = {
  disabled?: boolean;
  value: RPNInput.Country;
  options: CountryEntry[];
  onChange: (country: RPNInput.Country) => void;
  semSeta?: boolean;
};

function CountrySelect({ disabled, value: selected, options, onChange, semSeta }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const countries = options.filter((o): o is { label: string; value: RPNInput.Country } => !!o.value);
  const pinned = PINNED.map((c) => countries.find((o) => o.value === c)).filter(
    (o): o is { label: string; value: RPNInput.Country } => !!o,
  );
  const rest = countries
    .filter((o) => !PINNED.includes(o.value))
    .sort((a, b) => a.label.localeCompare(b.label, "pt"));

  const renderItem = ({ value, label }: { value: RPNInput.Country; label: string }) => (
    <CommandItem
      key={value}
      value={`${label} +${RPNInput.getCountryCallingCode(value)}`}
      onSelect={() => {
        onChange(value);
        setOpen(false);
      }}
      className="gap-2"
    >
      <FlagIcon country={value} countryName={label} />
      <span className="flex-1 truncate text-sm">{label}</span>
      <span className="text-sm text-muted-foreground">+{RPNInput.getCountryCallingCode(value)}</span>
      <Check className={cn("size-4", value === selected ? "opacity-100" : "opacity-0")} />
    </CommandItem>
  );

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label="Escolher país (DDI)"
          className="h-11 gap-1.5 rounded-s-md rounded-e-none border-r-0 bg-white px-3 shadow-xs focus:z-10"
        >
          <FlagIcon country={selected} countryName={selected} />
          <span className="text-sm font-light text-foreground">
            +{selected ? RPNInput.getCountryCallingCode(selected) : ""}
          </span>
          {!semSeta && <ChevronsUpDown className="size-3.5 opacity-50" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="bc-theme w-[320px] p-0"
        // Ao escolher o país, a lib já foca o campo do número; não devolve o foco ao seletor.
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <Command>
          <CommandInput placeholder="Buscar país ou código…" />
          <CommandList className="max-h-72">
            <CommandEmpty>Nenhum país encontrado.</CommandEmpty>
            <CommandGroup>{pinned.map(renderItem)}</CommandGroup>
            <CommandSeparator />
            <CommandGroup>{rest.map(renderItem)}</CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function FlagIcon({ country, countryName }: RPNInput.FlagProps) {
  const Flag = flags[country];
  return (
    <span className="flex h-4 w-6 shrink-0 overflow-hidden rounded-sm bg-muted [&_svg]:size-full">
      {Flag && <Flag title={countryName} />}
    </span>
  );
}

export { isValidPhoneNumber } from "react-phone-number-input";

/**
 * O país inicial do telefone quando o IP não diz: o fuso do aparelho (Brasil), depois o idioma
 * (pt-BR, en-US…), depois EUA. Usado pelos formulários do webinar e da Brazilian Conference.
 */
export function paisDoAparelho(): RPNInput.Country {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  if (/Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Manaus|Belem|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Noronha/.test(tz)) return "BR";
  const regiao = (navigator.language.split("-")[1] || "").toUpperCase();
  return RPNInput.isSupportedCountry(regiao) ? (regiao as RPNInput.Country) : "US";
}
