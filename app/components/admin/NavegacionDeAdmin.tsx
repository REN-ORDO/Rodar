"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, CalendarClock, LayoutDashboard, ReceiptText, Users, type LucideIcon } from "lucide-react";
import Contenedor from "@/app/components/ui/Contenedor";
import { unirClases } from "@/app/components/ui/unirClases";
import { RUTAS } from "@/lib/dominio/rutas";

type EnlaceDeAdmin = {
  texto: string;
  href: string;
  Icono: LucideIcon;
};

const ENLACES_DE_ADMIN: EnlaceDeAdmin[] = [
  { texto: "Panel", href: RUTAS.admin, Icono: LayoutDashboard },
  { texto: "Inventario", href: RUTAS.adminInventario, Icono: Boxes },
  { texto: "Ventas", href: RUTAS.adminVentas, Icono: ReceiptText },
  { texto: "Reservas", href: RUTAS.adminReservas, Icono: CalendarClock },
  { texto: "Usuarios", href: RUTAS.adminUsuarios, Icono: Users },
];

/** "/admin" es la raíz de todas las demás: solo cuenta como actual si la ruta es exactamente esa. */
function esLaSeccionActual(rutaActual: string, href: string): boolean {
  if (href === RUTAS.admin) return rutaActual === href;
  return rutaActual === href || rutaActual.startsWith(`${href}/`);
}

/**
 * Pestañas de la administración. Se ven igual a 390 px y a 1440 px: los
 * enlaces cambian de línea en lugar de esconderse detrás de un menú.
 */
export default function NavegacionDeAdmin() {
  const rutaActual = usePathname();

  return (
    <nav aria-label="Secciones de administración" className="border-b border-concreto bg-white">
      <Contenedor ancho="amplio">
        <ul className="flex flex-wrap gap-x-2">
          {ENLACES_DE_ADMIN.map(({ texto, href, Icono }) => {
            const esActual = esLaSeccionActual(rutaActual, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={esActual ? "page" : undefined}
                  className={unirClases(
                    "inline-flex min-h-objetivo items-center gap-2 border-b-4 px-3 text-sm font-semibold",
                    esActual ? "border-lima" : "border-transparent hover:border-concreto",
                  )}
                >
                  <Icono aria-hidden="true" className="size-4" />
                  {texto}
                </Link>
              </li>
            );
          })}
        </ul>
      </Contenedor>
    </nav>
  );
}
