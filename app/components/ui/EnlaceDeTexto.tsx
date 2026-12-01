import Link from "next/link";
import type { ComponentProps } from "react";
import { unirClases } from "./unirClases";

type PropiedadesDeEnlaceDeTexto = ComponentProps<typeof Link> & {
  /** Más peso para el enlace que es la acción principal de un texto. */
  destacado?: boolean;
};

/** Enlace dentro de un párrafo: subrayado que se quita al pasar el cursor. Acepta todo lo de next/link. */
export default function EnlaceDeTexto({ destacado = false, className, ...propiedadesDelEnlace }: PropiedadesDeEnlaceDeTexto) {
  return (
    <Link
      className={unirClases("underline underline-offset-4 hover:no-underline", destacado && "font-semibold", className)}
      {...propiedadesDelEnlace}
    />
  );
}
