import type { ReactNode } from "react";
import { CLASES_DE_TONO, ICONO_DE_TONO, type Tono } from "./tonos";
import { unirClases } from "./unirClases";

type PropiedadesDeAviso = {
  tono: Exclude<Tono, "neutro">;
  /** Frase corta en negrita antes del detalle. */
  titulo?: string;
  children: ReactNode;
};

/**
 * Mensaje en línea (error, éxito, aviso, información). Los errores se anuncian
 * de inmediato a los lectores de pantalla; el resto, con calma.
 */
export default function Aviso({ tono, titulo, children }: PropiedadesDeAviso) {
  const Icono = ICONO_DE_TONO[tono];
  const rolDeAnuncio = tono === "error" ? "alert" : "status";

  return (
    <div
      role={rolDeAnuncio}
      className={unirClases("flex items-start gap-3 rounded-control border p-3 text-sm", CLASES_DE_TONO[tono])}
    >
      <Icono aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div>
        {titulo && <p className="font-semibold">{titulo}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
