import type { Metadata } from "next";
import { Suspense } from "react";
import ContenedorDeVentas from "@/app/components/admin/ContenedorDeVentas";
import EsqueletoDeListado from "@/app/components/admin/EsqueletoDeListado";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = { title: "Ventas · Administración · Rodar" };

export default function VentasDeAdmin({ searchParams }: PageProps<"/admin/ventas">) {
  return (
    <ContenedorDePagina
      ancho="amplio"
      sobretitulo="Administración"
      titulo="Ventas"
      descripcion="Pedidos de compra con su cliente, total, fecha y estado."
    >
      <Suspense fallback={<EsqueletoDeListado etiqueta="Cargando las ventas…" />}>
        <ContenedorDeVentas parametros={searchParams} />
      </Suspense>
    </ContenedorDePagina>
  );
}
