import { Suspense } from "react";
import type { Metadata } from "next";
import { iniciarConGoogle } from "@/app/auth/acciones";
import AccesoConGoogle from "@/app/components/autenticacion/AccesoConGoogle";
import CargandoDeFormulario from "@/app/components/autenticacion/CargandoDeFormulario";
import FormularioConSesionRevisada from "@/app/components/autenticacion/FormularioConSesionRevisada";
import FormularioDeRegistro from "@/app/components/autenticacion/FormularioDeRegistro";
import MarcoDeAutenticacion from "@/app/components/autenticacion/MarcoDeAutenticacion";
import { rutaDeInicioDeSesion } from "@/lib/dominio/rutas";
import { registrarse } from "./acciones";

export const metadata: Metadata = { title: "Crear cuenta · Rodar" };

export default function PaginaDeRegistro({ searchParams }: PageProps<"/registro">) {
  return (
    <MarcoDeAutenticacion
      sobretitulo="Tu cuenta"
      titulo="Crea tu cuenta"
      descripcion="Con una cuenta puedes comprar, reservar y consultar tu historial."
    >
      <Suspense fallback={<CargandoDeFormulario />}>
        <FormularioConSesionRevisada searchParams={searchParams}>
          {(siguiente) => (
            <div className="flex flex-col gap-4">
              <AccesoConGoogle accion={iniciarConGoogle} siguiente={siguiente} />
              <FormularioDeRegistro
                accion={registrarse}
                siguiente={siguiente}
                rutaDeInicioDeSesion={rutaDeInicioDeSesion(siguiente)}
              />
            </div>
          )}
        </FormularioConSesionRevisada>
      </Suspense>
    </MarcoDeAutenticacion>
  );
}
