import type { GeometriaDeLlanta } from "./fotosDelParallax";

/** Grados de arco de cada trazo sobre la llanta. */
const ARCO_DEL_DESTELLO_LIMA = { desde: 0, hasta: 34 };
const ARCO_DEL_REFLEJO = { desde: 180, hasta: 203 };

function aRadianes(grados: number): number {
  return (grados * Math.PI) / 180;
}

/** Trazo de arco de circunferencia de un radio, entre dos ángulos (en grados), centrado en (0, 0). */
function trazarArco(radio: number, desde: number, hasta: number): string {
  const xInicial = radio * Math.cos(aRadianes(desde));
  const yInicial = radio * Math.sin(aRadianes(desde));
  const xFinal = radio * Math.cos(aRadianes(hasta));
  const yFinal = radio * Math.sin(aRadianes(hasta));
  return `M${xInicial} ${yInicial} A${radio} ${radio} 0 0 1 ${xFinal} ${yFinal}`;
}

type PropiedadesDeLlantasGiratorias = {
  anchoOriginal: number;
  altoOriginal: number;
  llantas: GeometriaDeLlanta[];
};

/**
 * Dos trazos (uno lima, uno de reflejo) sobre cada llanta de la foto. Quien
 * anima los giros busca los grupos con data-llanta y les cambia el ángulo; aquí
 * solo se dibujan. Decorativo: nadie que use lector de pantalla lo percibe.
 */
export default function LlantasGiratorias({ anchoOriginal, altoOriginal, llantas }: PropiedadesDeLlantasGiratorias) {
  return (
    <svg
      aria-hidden="true"
      data-llantas=""
      viewBox={`0 0 ${anchoOriginal} ${altoOriginal}`}
      className="absolute inset-0 size-full overflow-hidden opacity-0"
    >
      {llantas.map(({ centroX, centroY, radioHorizontal, radioVertical }, posicion) => (
        // El óvalo se logra estirando el círculo en vertical: así el arco gira como una llanta en perspectiva.
        <g key={posicion} transform={`translate(${centroX} ${centroY}) scale(1 ${radioVertical / radioHorizontal})`}>
          <g data-llanta="">
            <path
              d={trazarArco(radioHorizontal, ARCO_DEL_DESTELLO_LIMA.desde, ARCO_DEL_DESTELLO_LIMA.hasta)}
              className="fill-none stroke-lima stroke-8 [stroke-linecap:round]"
            />
            <path
              d={trazarArco(radioHorizontal, ARCO_DEL_REFLEJO.desde, ARCO_DEL_REFLEJO.hasta)}
              className="fill-none stroke-concreto stroke-6 [stroke-linecap:round]"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
