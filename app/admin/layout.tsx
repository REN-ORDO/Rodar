import type { Metadata } from "next";
import { Suspense } from "react";
import ProteccionDeAdmin from "@/app/components/admin/ProteccionDeAdmin";
import Cargando from "@/app/components/ui/Cargando";
import Contenedor from "@/app/components/ui/Contenedor";

export const metadata: Metadata = {
  title: "Administración · Rodar",
  // El panel es privado: que los buscadores no lo indexen.
  robots: { index: false, follow: false },
};

export default function LayoutDeAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<VerificandoAcceso />}>
      <ProteccionDeAdmin>{children}</ProteccionDeAdmin>
    </Suspense>
  );
}

/** Mientras se comprueba la sesión no se muestra nada del panel, solo que se está cargando. */
function VerificandoAcceso() {
  return (
    <Contenedor ancho="amplio" relleno="pagina">
      <Cargando etiqueta="Verificando tu acceso…">
        <p aria-hidden="true" className="text-asfalto">
          Cargando…
        </p>
      </Cargando>
    </Contenedor>
  );
}
