import type { ReactNode } from "react";
import { redirigirSiYaHaySesion } from "@/lib/datos/sesion";
import { leerRutaSiguiente } from "@/lib/dominio/autenticacion";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import type { ParametrosDeLaDireccion } from "@/lib/dominio/lectorDeFormularios";

type PropiedadesDeFormularioConSesionRevisada = {
  searchParams: Promise<ParametrosDeLaDireccion>;
  /** Pinta el formulario con la ruta segura a la que volver después de entrar. */
  children: (siguiente: string) => ReactNode;
};

/**
 * Contenedor compartido por /login y /registro: lee la URL y la sesión; si ya
 * hay sesión redirige antes de mostrar nada, y si no entrega el destino seguro
 * al formulario. Lee cookies, así que va dentro de <Suspense>.
 */
export default async function FormularioConSesionRevisada({
  searchParams,
  children,
}: PropiedadesDeFormularioConSesionRevisada) {
  const siguiente = leerRutaSiguiente((await searchParams)[CAMPOS_DE_AUTENTICACION.SIGUIENTE]);
  await redirigirSiYaHaySesion(siguiente);

  return <>{children(siguiente)}</>;
}
