// Logo da LifeWave Brand Partner pintada com a cor da headline (#0b2a5c). A imagem continua no lugar
// (invisível) para dar o tamanho e o texto alternativo; por cima, a cor recortada no formato da logo
// com mask-image.
import logo from "./assets/logo-brandpartner.png?url";

export default function Logo() {
  const mascara = `url(${logo}) center / contain no-repeat`;
  return (
    <span className="relative block">
      <img src={logo} alt="LifeWave Brand Partner" className="h-auto w-full opacity-0 md:w-[154px] lg:w-[181px]" />
      <span aria-hidden="true" className="absolute inset-0 bg-[#0b2a5c]" style={{ mask: mascara, WebkitMask: mascara }} />
    </span>
  );
}
