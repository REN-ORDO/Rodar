import { unirClases } from "./unirClases";

/** Aspecto común de input y select: 44 px de alto, borde que cambia si hay error. */
export function clasesDeControl(tieneError: boolean): string {
  return unirClases(
    "min-h-objetivo w-full rounded-control border bg-white px-3 text-base text-carbon",
    "disabled:cursor-not-allowed disabled:opacity-50",
    tieneError ? "border-error" : "border-asfalto",
  );
}
