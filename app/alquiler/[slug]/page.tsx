import { Suspense } from "react";
import type { Metadata } from "next";
import ContenidoDeAlquilerDeBicicleta from "@/app/components/alquiler/ContenidoDeAlquilerDeBicicleta";
import Cargando from "@/app/components/ui/Cargando";
import Contenedor from "@/app/components/ui/Contenedor";
import Esqueleto from "@/app/components/ui/Esqueleto";

export const metadata: Metadata = { title: "Reserva tu bici · Rodar" };

export default function PaginaDeAlquilerDeBicicleta({ params, searchParams }: PageProps<"/alquiler/[slug]">) {
  return (
    <Suspense fallback={<CargandoDeLaReserva />}>
      <ContenidoDeAlquilerDeBicicleta params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function CargandoDeLaReserva() {
  return (
    <Contenedor relleno="pagina">
      <Cargando etiqueta="Cargando la reserva…">
        <div className="flex flex-col gap-6">
          <Esqueleto className="h-14 w-2/3" />
          <div className="grid gap-8 lg:grid-cols-3">
            <Esqueleto className="h-80 w-full lg:col-span-2" />
            <Esqueleto className="h-80 w-full" />
          </div>
        </div>
      </Cargando>
    </Contenedor>
  );
}
