"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { unirClases } from "@/app/components/ui/unirClases";

type PropiedadesDeEnlaceDeNavegacion = {
  href: string;
  children: ReactNode;
  /** Se ejecuta al hacer clic (el menú móvil lo usa para cerrarse). */
  alNavegar?: () => void;
  className?: string;
};

type PropiedadesDeEnlace = PropiedadesDeEnlaceDeNavegacion & {
  esLaPaginaActual: boolean;
};

function Enlace({ href, children, alNavegar, className, esLaPaginaActual }: PropiedadesDeEnlace) {
  return (
    <Link
      href={href}
      onClick={alNavegar}
      aria-current={esLaPaginaActual ? "page" : undefined}
      className={unirClases(
        "inline-flex min-h-objetivo items-center text-sm font-semibold underline-offset-4 hover:underline",
        esLaPaginaActual && "underline",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function EnlaceConPaginaActual(propiedades: PropiedadesDeEnlaceDeNavegacion) {
  const rutaActual = usePathname();
  const esLaPaginaActual = rutaActual === propiedades.href || rutaActual.startsWith(`${propiedades.href}/`);

  return <Enlace {...propiedades} esLaPaginaActual={esLaPaginaActual} />;
}

/**
 * Enlace del menú que se marca como página actual (aria-current + subrayado) cuando la ruta coincide.
 *
 * usePathname() es un dato de la petición en las rutas dinámicas (/bicicletas/[slug]), así que
 * debe leerse dentro de <Suspense>. Mientras tanto se pinta el mismo enlace sin marcar,
 * para que el encabezado no desaparezca ni salte.
 */
export default function EnlaceDeNavegacion(propiedades: PropiedadesDeEnlaceDeNavegacion) {
  return (
    <Suspense fallback={<Enlace {...propiedades} esLaPaginaActual={false} />}>
      <EnlaceConPaginaActual {...propiedades} />
    </Suspense>
  );
}
