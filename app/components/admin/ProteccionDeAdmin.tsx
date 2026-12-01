import type { ReactNode } from "react";
import { exigirAdministrador } from "@/lib/datos/sesion";
import NavegacionDeAdmin from "./NavegacionDeAdmin";

/**
 * Puerta de toda la administración. Sin sesión redirige al login; con sesión
 * de cliente responde 404. Hasta que se sabe quién es, no se pinta NADA del
 * panel (ni el menú): así nadie sin permiso descubre que /admin existe.
 * Lee cookies, por eso debe ir dentro de <Suspense>.
 *
 * Es la primera barrera, no la única: cada contenedor de datos del panel vuelve
 * a llamar exigirAdministrador() (defensa en profundidad). Las lecturas de
 * sesión que usa están cacheadas por petición, así que repetirlo no cuesta
 * consultas de más.
 */
export default async function ProteccionDeAdmin({ children }: { children: ReactNode }) {
  await exigirAdministrador();

  return (
    <>
      <NavegacionDeAdmin />
      {children}
    </>
  );
}
