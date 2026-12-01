import { Suspense } from "react";
import { exigirUsuario } from "@/lib/datos/sesion";
import { RUTAS } from "@/lib/dominio/rutas";
import CargandoDeSeccion from "./CargandoDeSeccion";
import SeccionDeMisPedidos from "./SeccionDeMisPedidos";
import SeccionDeMisReservas from "./SeccionDeMisReservas";
import SeccionDePerfil from "./SeccionDePerfil";

/**
 * Contenedor de /cuenta. Primero exige sesión (sin ella redirige a /login) y
 * luego cada sección carga por su cuenta: una lenta o fallida no bloquea las demás.
 */
export default async function ContenidoDeCuenta() {
  await exigirUsuario(RUTAS.cuenta);

  return (
    <div className="flex flex-col gap-12">
      <Suspense fallback={<CargandoDeSeccion etiqueta="Cargando tu perfil…" />}>
        <SeccionDePerfil />
      </Suspense>
      <Suspense fallback={<CargandoDeSeccion etiqueta="Cargando tus pedidos…" />}>
        <SeccionDeMisPedidos />
      </Suspense>
      <Suspense fallback={<CargandoDeSeccion etiqueta="Cargando tus reservas…" />}>
        <SeccionDeMisReservas />
      </Suspense>
    </div>
  );
}
