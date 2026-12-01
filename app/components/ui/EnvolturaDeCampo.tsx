import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { unirClases } from "./unirClases";

type PropiedadesDeEnvolturaDeCampo = {
  /** Mismo id que lleva el control, para enlazar la etiqueta. */
  id: string;
  etiqueta: string;
  /** La etiqueta sigue ahí para lectores de pantalla, pero no se ve. */
  ocultarEtiqueta?: boolean;
  esObligatorio?: boolean;
  ayuda?: string;
  error?: string;
  /** El control (input, select...). */
  children: ReactNode;
};

/** Ids que el control debe usar en aria-describedby. */
export function idDeAyuda(id: string): string {
  return `${id}-ayuda`;
}

export function idDeError(id: string): string {
  return `${id}-error`;
}

/** Etiqueta + control + ayuda + error. Lo comparten Campo y CampoDeSeleccion. */
export default function EnvolturaDeCampo({
  id,
  etiqueta,
  ocultarEtiqueta = false,
  esObligatorio = false,
  ayuda,
  error,
  children,
}: PropiedadesDeEnvolturaDeCampo) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={unirClases(ocultarEtiqueta ? "sr-only" : "text-sm font-semibold")}>
        {etiqueta}
        {esObligatorio && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {ayuda && (
        <p id={idDeAyuda(id)} className="text-sm text-asfalto">
          {ayuda}
        </p>
      )}
      {error && (
        // El icono y el texto acompañan al color rojo: el error no depende solo del color.
        <p id={idDeError(id)} className="flex items-center gap-1 text-sm font-semibold text-error">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
