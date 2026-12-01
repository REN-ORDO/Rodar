import { Suspense } from "react";
import type { Metadata } from "next";
import ContenidoDeReserva from "@/app/components/alquiler/ContenidoDeReserva";
import Cargando from "@/app/components/ui/Cargando";
import Contenedor from "@/app/components/ui/Contenedor";
import Esqueleto from "@/app/components/ui/Esqueleto";

export const metadata: Metadata = { title: "Tu reserva · Rodar" };

export default function PaginaDeReserva({ params }: PageProps<"/reservas/[id]">) {
  return (
    <Suspense fallback={<CargandoDeLaReserva />}>
      <ContenidoDeReserva params={params} />
    </Suspense>
  );
}

function CargandoDeLaReserva() {
  return (
    <Contenedor relleno="pagina">
      <Cargando etiqueta="Cargando tu reserva…">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
          <Esqueleto className="size-20 rounded-full" />
          <Esqueleto className="h-14 w-3/4" />
          <Esqueleto className="h-96 w-full" />
        </div>
      </Cargando>
    </Contenedor>
  );
}
