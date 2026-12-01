import { Suspense } from "react";
import type { Metadata } from "next";
import BotonDeCerrarSesion from "@/app/components/autenticacion/BotonDeCerrarSesion";
import CargandoDeSeccion from "@/app/components/cuenta/CargandoDeSeccion";
import ContenidoDeCuenta from "@/app/components/cuenta/ContenidoDeCuenta";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";
import { cerrarSesion } from "./acciones";

export const metadata: Metadata = { title: "Mi cuenta · Rodar" };

export default function PaginaDeCuenta() {
  return (
    <ContenedorDePagina
      sobretitulo="Tu cuenta"
      titulo="Mi cuenta"
      descripcion="Tu perfil, tus pedidos y tus reservas en un solo lugar."
      acciones={
        <form action={cerrarSesion}>
          <BotonDeCerrarSesion />
        </form>
      }
    >
      <Suspense fallback={<CargandoDeSeccion etiqueta="Cargando tu cuenta…" />}>
        <ContenidoDeCuenta />
      </Suspense>
    </ContenedorDePagina>
  );
}
