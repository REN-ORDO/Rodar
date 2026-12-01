import type { Metadata } from "next";
import { Suspense } from "react";
import ContenedorDeIndicadores from "@/app/components/admin/ContenedorDeIndicadores";
import Cargando from "@/app/components/ui/Cargando";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";
import Esqueleto from "@/app/components/ui/Esqueleto";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

export const metadata: Metadata = { title: "Panel · Administración · Rodar" };

/** Una por cada tarjeta de RejillaDeIndicadores, para que la página no salte al llegar los datos. */
const CANTIDAD_DE_TARJETAS_DE_INDICADORES = 6;
const POSICIONES_DE_TARJETAS = crearPosicionesDeEsqueletos(CANTIDAD_DE_TARJETAS_DE_INDICADORES);

export default function PanelDeAdmin() {
  return (
    <ContenedorDePagina
      ancho="amplio"
      sobretitulo="Administración"
      titulo="Panel"
      descripcion="Cifras calculadas solo con pedidos y reservas confirmados. Cambian al registrarse una venta o completarse una reserva."
    >
      <Suspense fallback={<CargandoIndicadores />}>
        <ContenedorDeIndicadores />
      </Suspense>
    </ContenedorDePagina>
  );
}

function CargandoIndicadores() {
  return (
    <Cargando etiqueta="Calculando las cifras del panel…">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {POSICIONES_DE_TARJETAS.map((posicion) => (
          <Esqueleto key={posicion} className="h-40 w-full rounded-tarjeta" />
        ))}
      </div>
    </Cargando>
  );
}
