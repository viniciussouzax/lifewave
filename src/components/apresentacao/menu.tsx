// Botão de menu da nav e o painel lateral (Sheet do shadcn), no padrão do navbar dos blocos do
// shadcn space (hero-45), com os links do site.
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Logo from "./logo";
import { menu } from "./data";

export default function MenuLateral() {
  const [aberto, setAberto] = useState(false);
  const atual = typeof location !== "undefined" ? location.pathname.replace(/\/$/, "") || "/" : "/";

  return (
    <Sheet open={aberto} onOpenChange={setAberto}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Abrir menu"
          className="size-10 shrink-0 cursor-pointer rounded-full border-0 bg-transparent text-[#0b2a5c] shadow-none hover:bg-transparent hover:text-[#0b2a5c]/70 aria-expanded:bg-transparent dark:bg-transparent"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className="bc-theme flex flex-col gap-6 border-l border-border bg-background p-5">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Páginas do site e inscrição na apresentação</SheetDescription>

        <SheetHeader className="flex-row items-center justify-between gap-4 p-0">
          <SheetClose asChild>
            <a href="/" aria-label="LifeWave Brand Partner" className="block w-[150px] transition-opacity hover:opacity-80">
              <Logo />
            </a>
          </SheetClose>
          <SheetClose
            aria-label="Fechar menu"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border text-[#0b2a5c] transition-colors hover:bg-muted"
          >
            <X className="size-4" />
          </SheetClose>
        </SheetHeader>

        <nav aria-label="Menu" className="flex flex-col gap-1">
          {menu.map((item) => {
            const ativo = item.href === atual;
            return (
              <SheetClose key={item.href} asChild>
                <a
                  href={item.href}
                  aria-current={ativo ? "page" : undefined}
                  className={
                    "rounded-full px-4 py-2.5 text-[16px] text-[#0b2a5c]/75 transition-colors hover:bg-muted hover:text-[#0b2a5c]" +
                    (ativo ? " bg-muted font-medium text-[#0b2a5c]" : "")
                  }
                >
                  {item.label}
                </a>
              </SheetClose>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
