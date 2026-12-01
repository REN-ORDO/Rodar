import { unirClases } from "./unirClases";

export type VarianteDeBoton = "primario" | "secundario" | "texto";
export type TamanoDeBoton = "normal" | "grande";

/**
 * Estilos compartidos por Boton (acción) y BotonEnlace (navegación): se ven
 * igual, solo cambia la etiqueta HTML.
 */
const BASE =
  "inline-flex items-center justify-center gap-3 rounded-control border font-semibold " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50";

const POR_VARIANTE: Record<VarianteDeBoton, string> = {
  // Lima con texto carbón: nunca texto blanco sobre lima.
  primario: "border-lima bg-lima px-5 text-carbon hover:underline hover:underline-offset-4",
  // Hereda el color del texto del contenedor: sirve sobre fondo claro y oscuro.
  secundario: "border-current bg-transparent px-5 hover:underline hover:underline-offset-4",
  texto: "border-transparent bg-transparent px-2 underline underline-offset-4 hover:no-underline",
};

const POR_TAMANO: Record<TamanoDeBoton, string> = {
  normal: "min-h-objetivo text-sm",
  grande: "min-h-12 text-base",
};

type OpcionesDeBoton = {
  variante: VarianteDeBoton;
  tamano: TamanoDeBoton;
  anchoCompleto: boolean;
  claseAdicional?: string;
};

export function clasesDeBoton({ variante, tamano, anchoCompleto, claseAdicional }: OpcionesDeBoton): string {
  return unirClases(BASE, POR_VARIANTE[variante], POR_TAMANO[tamano], anchoCompleto && "w-full", claseAdicional);
}
