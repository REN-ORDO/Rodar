import { RUTAS } from "@/lib/dominio/rutas";

export type EnlaceDelMenu = {
  texto: string;
  href: string;
};

/**
 * Enlaces de la navegación principal. "Cuenta" lleva a /cuenta: si no hay
 * sesión, esa página redirige a /login (así el encabezado no necesita leer la
 * sesión y se queda estático).
 */
export const ENLACES_DEL_MENU: EnlaceDelMenu[] = [
  { texto: "Catálogo", href: RUTAS.catalogo },
  { texto: "Alquiler", href: RUTAS.alquiler },
  { texto: "Cuenta", href: RUTAS.cuenta },
];
