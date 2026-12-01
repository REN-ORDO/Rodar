import type { ReactNode } from "react";
import Sobretitulo from "./Sobretitulo";
import { unirClases } from "./unirClases";

type NivelDeTitulo = "h1" | "h2";
type TamanoDelTitulo = "titular" | "grande" | "mediano";
type SeparacionConElContenido = "ninguna" | "media" | "amplia" | "muy_amplia";

const CLASES_POR_TAMANO: Record<TamanoDelTitulo, string> = {
  titular: "text-titular",
  grande: "text-3xl",
  mediano: "text-2xl",
};

const CLASES_POR_SEPARACION: Record<SeparacionConElContenido, string> = {
  ninguna: "",
  media: "mb-6",
  amplia: "mb-8",
  muy_amplia: "mb-8 md:mb-12",
};

type PropiedadesDeEncabezadoDeBloque = {
  /** "h1" para el título de la página (uno por página), "h2" para un bloque dentro de ella. */
  nivel: NivelDeTitulo;
  titulo: string;
  /** Para enlazar el bloque con aria-labelledby. */
  idDelTitulo?: string;
  sobretitulo?: string;
  descripcion?: string;
  /** Botones o enlaces alineados con el título. */
  acciones?: ReactNode;
  tamanoDelTitulo?: TamanoDelTitulo;
  separacion?: SeparacionConElContenido;
  /** <header> si es el encabezado de la página; <div> dentro de un bloque. */
  como?: "header" | "div";
};

/** Sobretítulo + título + descripción + acciones: lo repiten el encabezado de página y el de cada bloque. */
export default function EncabezadoDeBloque({
  nivel: Nivel,
  titulo,
  idDelTitulo,
  sobretitulo,
  descripcion,
  acciones,
  tamanoDelTitulo = "titular",
  separacion = "amplia",
  como: Etiqueta = "div",
}: PropiedadesDeEncabezadoDeBloque) {
  return (
    <Etiqueta
      className={unirClases("flex flex-wrap items-end justify-between gap-4", CLASES_POR_SEPARACION[separacion])}
    >
      <div>
        {sobretitulo && <Sobretitulo>{sobretitulo}</Sobretitulo>}
        <Nivel id={idDelTitulo} className={unirClases("mt-2 font-titulos", CLASES_POR_TAMANO[tamanoDelTitulo])}>
          {titulo}
        </Nivel>
        {descripcion && <p className="mt-4 max-w-prose text-asfalto">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap gap-3">{acciones}</div>}
    </Etiqueta>
  );
}
