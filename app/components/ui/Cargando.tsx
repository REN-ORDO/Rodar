import type { ReactNode } from "react";

type PropiedadesDeCargando = {
  /** Lo que escucha quien usa lector de pantalla. */
  etiqueta?: string;
  /** El esqueleto visual (uno o varios <Esqueleto />). */
  children: ReactNode;
};

/** Envoltorio accesible para un estado de carga: anuncia "Cargando…" y oculta el esqueleto visual. */
export default function Cargando({ etiqueta = "Cargando…", children }: PropiedadesDeCargando) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{etiqueta}</span>
      {children}
    </div>
  );
}
