import type { Metadata } from "next";
import { Suspense } from "react";
import ContenedorDeReservas from "@/app/components/admin/ContenedorDeReservas";
import EsqueletoDeListado from "@/app/components/admin/EsqueletoDeListado";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = { title: "Reservas · Administración · Rodar" };

export default function ReservasDeAdmin({ searchParams }: PageProps<"/admin/reservas">) {
  return (
    <ContenedorDePagina
      ancho="amplio"
      sobretitulo="Administración"
      titulo="Reservas"
      descripcion="Entrega la bicicleta cuando llegue el cliente y recíbela cuando la devuelva."
    >
      <Suspense fallback={<EsqueletoDeListado etiqueta="Cargando las reservas…" />}>
        <ContenedorDeReservas parametros={searchParams} />
      </Suspense>
    </ContenedorDePagina>
  );
}
