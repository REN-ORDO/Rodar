import { Suspense } from "react";
import type { Metadata } from "next";
import { iniciarConGoogle } from "@/app/auth/acciones";
import AccesoConGoogle from "@/app/components/autenticacion/AccesoConGoogle";
import CargandoDeFormulario from "@/app/components/autenticacion/CargandoDeFormulario";
import FormularioConSesionRevisada from "@/app/components/autenticacion/FormularioConSesionRevisada";
import FormularioDeInicioDeSesion from "@/app/components/autenticacion/FormularioDeInicioDeSesion";
import MarcoDeAutenticacion from "@/app/components/autenticacion/MarcoDeAutenticacion";
import { rutaDeRegistro } from "@/lib/dominio/rutas";
import { iniciarSesion } from "./acciones";

export const metadata: Metadata = { title: "Iniciar sesión · Rodar" };

export default function PaginaDeInicioDeSesion({ searchParams }: PageProps<"/login">) {
  return (
    <MarcoDeAutenticacion
      sobretitulo="Tu cuenta"
      titulo="Inicia sesión"
      descripcion="Entra para ver tus pedidos y reservas, y confirmar tus alquileres."
    >
      <Suspense fallback={<CargandoDeFormulario />}>
        <FormularioConSesionRevisada searchParams={searchParams}>
          {(siguiente) => (
            <div className="flex flex-col gap-4">
              <AccesoConGoogle accion={iniciarConGoogle} siguiente={siguiente} />
              <FormularioDeInicioDeSesion
                accion={iniciarSesion}
                siguiente={siguiente}
                rutaDeRegistro={rutaDeRegistro(siguiente)}
              />
            </div>
          )}
        </FormularioConSesionRevisada>
      </Suspense>
    </MarcoDeAutenticacion>
  );
}
