import Image from "next/image";
import type { Ref } from "react";
import type { FotoDelParallax } from "./fotosDelParallax";
import { FOTO_DE_DESTINO, FOTO_DE_ORIGEN } from "./fotosDelParallax";
import LlantasGiratorias from "./LlantasGiratorias";

function PoseDeBicicleta({ foto }: { foto: FotoDelParallax }) {
  return (
    // El tamaño de la pose lo fija quien mide la página; el movimiento es solo transform y opacity.
    <div data-pose="" className="absolute opacity-0 will-change-[transform,opacity]">
      {/* La sombra va dentro de la pose para escalar y desvanecerse con ella. Su opacidad llega por una variable. */}
      <div className="absolute inset-x-[11%] -bottom-[2%] h-[11%] rounded-full bg-carbon opacity-[var(--opacidad-de-la-sombra,0)] blur-sm" />
      <Image
        src={foto.ruta}
        alt=""
        fill
        sizes={foto.tamanosDeImagen}
        loading="eager"
        className="object-contain select-none"
      />
      <LlantasGiratorias anchoOriginal={foto.anchoOriginal} altoOriginal={foto.altoOriginal} llantas={foto.llantas} />
    </div>
  );
}

/**
 * Capa flotante y decorativa con las dos fotos de la bici (la del hero y la de
 * la tarjeta). Empieza invisible; el parallax la mueve. No recibe clics ni la
 * leen los lectores de pantalla. Presentacional: no sabe cómo se anima.
 */
export default function CapaDeBicicleta({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-20 size-0 perspective-midrange opacity-0 will-change-transform"
    >
      <PoseDeBicicleta foto={FOTO_DE_ORIGEN} />
      <PoseDeBicicleta foto={FOTO_DE_DESTINO} />
    </div>
  );
}
