import Insignia from "@/app/components/ui/Insignia";
import { unirClases } from "@/app/components/ui/unirClases";
import { ETIQUETA_DE_CLASE_DE_FILTRO } from "@/lib/dominio/catalogo";
import { pluralizarCantidad } from "@/lib/dominio/formato";
import { agruparSugerencias, type SugerenciaDeFiltro } from "@/lib/dominio/sugerenciasDelCatalogo";

/** Id de cada opción: el campo lo usa en aria-activedescendant. */
export function idDeOpcionDeSugerencia(idDeLaLista: string, indice: number): string {
  return `${idDeLaLista}-opcion-${indice}`;
}

type PropiedadesDeListaDeSugerencias = {
  idDeLaLista: string;
  sugerencias: SugerenciaDeFiltro[];
  indiceResaltado: number;
  alElegir: (sugerencia: SugerenciaDeFiltro) => void;
  alResaltar: (indice: number) => void;
  /** Productos que habría al elegir la opción resaltada; undefined si no se puede saber (búsqueda por nombre). */
  cantidadDeProductos: number | undefined;
  /** "Mostrar N productos": elige la opción resaltada, igual que Enter. */
  alMostrarProductos: () => void;
};

/**
 * Lista desplegable de la barra de búsqueda: opciones agrupadas por tipo de
 * filtro, con su etiqueta y cuántos productos habría. La opción resaltada se
 * distingue por fondo y barra lateral, no solo por color. Presentacional: el
 * foco se queda en el campo, así que las filas no se enfocan (el ratón no le
 * quita el foco al campo).
 */
export default function ListaDeSugerencias({
  idDeLaLista,
  sugerencias,
  indiceResaltado,
  alElegir,
  alResaltar,
  cantidadDeProductos,
  alMostrarProductos,
}: PropiedadesDeListaDeSugerencias) {
  return (
    <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-tarjeta border border-carbon bg-white shadow-lg">
      <ul id={idDeLaLista} role="listbox" aria-label="Sugerencias de filtros" className="max-h-80 overflow-y-auto p-2">
        {agruparSugerencias(sugerencias).map((grupo) => (
          <li key={grupo.clase} role="presentation" className="border-t border-concreto first:border-t-0">
            <ul role="group" aria-label={grupo.etiqueta}>
              {grupo.sugerencias.map((sugerencia) => {
                const indice = sugerencias.indexOf(sugerencia);
                const estaResaltada = indice === indiceResaltado;
                return (
                  <li
                    key={sugerencia.id}
                    id={idDeOpcionDeSugerencia(idDeLaLista, indice)}
                    role="option"
                    aria-selected={estaResaltada}
                    onMouseDown={(evento) => evento.preventDefault()}
                    onMouseMove={() => alResaltar(indice)}
                    onClick={() => alElegir(sugerencia)}
                    className={unirClases(
                      "flex min-h-objetivo cursor-pointer items-center justify-between gap-3 rounded-control border-l-4 px-3 text-sm",
                      estaResaltada ? "border-carbon bg-lima" : "border-transparent",
                    )}
                  >
                    <span className="font-semibold">{sugerencia.etiqueta}</span>
                    <span className="flex shrink-0 items-center gap-2 text-asfalto">
                      {ETIQUETA_DE_CLASE_DE_FILTRO[sugerencia.filtro.clase]}
                      {sugerencia.cantidad !== undefined && <Insignia tono="concreto">{sugerencia.cantidad}</Insignia>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-3 border-t border-concreto px-4 py-2 text-sm text-asfalto">
        <p className="hidden sm:block">
          <kbd className="font-sans font-semibold">↑↓</kbd> mover · <kbd className="font-sans font-semibold">Enter</kbd>{" "}
          agregar · <kbd className="font-sans font-semibold">Esc</kbd> cerrar
        </p>
        <button
          type="button"
          onMouseDown={(evento) => evento.preventDefault()}
          onClick={alMostrarProductos}
          className="ml-auto inline-flex min-h-objetivo items-center rounded-control px-2 font-semibold text-carbon underline underline-offset-4 hover:no-underline"
        >
          {cantidadDeProductos === undefined
            ? "Mostrar resultados"
            : `Mostrar ${pluralizarCantidad(cantidadDeProductos, "producto", "productos")}`}
        </button>
      </div>
    </div>
  );
}
