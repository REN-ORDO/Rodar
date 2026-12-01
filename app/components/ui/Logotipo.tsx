import Link from "next/link";
import { RUTAS } from "@/lib/dominio/rutas";
import { unirClases } from "./unirClases";

type PropiedadesDeLogotipo = {
  conIcono?: boolean;
  etiquetaAccesible?: string;
  /** Color de texto, por ejemplo "text-lima" sobre fondo oscuro. Por defecto hereda. */
  className?: string;
};

/** Marca "rodar." que lleva a la portada. */
export default function Logotipo({
  conIcono = true,
  etiquetaAccesible = "Rodar, inicio",
  className,
}: PropiedadesDeLogotipo) {
  return (
    <Link
      href={RUTAS.inicio}
      aria-label={etiquetaAccesible}
      className={unirClases(
        "inline-flex min-h-objetivo items-center gap-1.5 font-titulos text-3xl leading-none font-bold tracking-tighter italic",
        className,
      )}
    >
      {conIcono && (
        <svg aria-hidden="true" viewBox="0 0 100 60" fill="none" stroke="currentColor" strokeWidth="8" className="w-9">
          <circle cx="33" cy="30" r="22" strokeDasharray="110 28" transform="rotate(-35 33 30)" />
          <circle cx="65" cy="30" r="22" strokeDasharray="110 28" transform="rotate(145 65 30)" />
          <path d="M33 30H65" />
        </svg>
      )}
      rodar.
    </Link>
  );
}
