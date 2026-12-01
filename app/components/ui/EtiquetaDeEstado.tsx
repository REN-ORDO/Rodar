import type { ReactNode } from "react";
import { CLASES_DE_TONO, ICONO_DE_TONO, type Tono } from "./tonos";
import { unirClases } from "./unirClases";

type PropiedadesDeEtiquetaDeEstado = {
  tono: Tono;
  children: ReactNode;
};

/** Píldora de estado: icono + texto + color. Ej.: "Confirmada", "Sin stock". */
export default function EtiquetaDeEstado({ tono, children }: PropiedadesDeEtiquetaDeEstado) {
  const Icono = ICONO_DE_TONO[tono];

  return (
    <span
      className={unirClases(
        "inline-flex items-center gap-1 rounded-control border px-2 py-1 text-xs font-semibold",
        CLASES_DE_TONO[tono],
      )}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {children}
    </span>
  );
}
