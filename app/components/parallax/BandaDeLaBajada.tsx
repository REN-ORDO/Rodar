/** Alto de la banda: da el recorrido en el que la bici baja. Más baja en móvil porque el scroll es más corto (tokens en @theme de globals.css). */
const ALTURA_DE_LA_BANDA = "h-bajada max-md:h-bajada-movil";

/**
 * Franja oscura entre el hero y las bicicletas: el "terreno" por donde baja la
 * bici, con el camino dibujado como una línea tenue y otra de puntos lima.
 * Es solo decoración (aria-hidden) y desaparece con movimiento reducido.
 */
export default function BandaDeLaBajada() {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-linear-to-b from-carbon via-carbon via-60% to-carbon-claro motion-reduce:hidden ${ALTURA_DE_LA_BANDA}`}
    >
      {/* preserveAspectRatio="none" estira el camino al ancho y alto de la banda; non-scaling-stroke evita que el trazo se deforme. */}
      <svg viewBox="0 0 1000 500" preserveAspectRatio="none" className="block size-full">
        <path
          d="M865 -60 C850 90 685 155 500 223 S122 358 122 432 Q122 505 278 525"
          className="fill-none stroke-tiza/20 stroke-1 [vector-effect:non-scaling-stroke]"
        />
        <path
          d="M838 -60 C824 79 659 137 480 205 S94 339 94 431 Q94 522 264 545"
          className="fill-none stroke-lima/50 stroke-2 [stroke-dasharray:11_13] [vector-effect:non-scaling-stroke]"
        />
      </svg>
    </div>
  );
}
