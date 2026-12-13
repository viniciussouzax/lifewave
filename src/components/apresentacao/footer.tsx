// Footer simples do Brazilian Conference (braziliancon/footer.tsx), com o nome do site.
// Transparente: fica por cima do fundo do hero (e da sala), no fim da tela.
export default function Footer() {
  return (
    <footer className="relative z-10 py-6">
      {/* Mesmas margens da nav e do conteúdo, para o texto alinhar à esquerda com eles. */}
      <p className="mx-auto w-full max-w-7xl px-6 text-left text-[13px] leading-[1.5] text-[#0b2a5c]/70 sm:px-10 lg:px-12">
        © 2026 Brand Partner Team. Todos os direitos reservados.
      </p>
    </footer>
  );
}
