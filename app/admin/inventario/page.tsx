import type { Metadata } from "next";
import { Suspense } from "react";
import ContenedorDeInventario from "@/app/components/admin/ContenedorDeInventario";
import EsqueletoDeListado from "@/app/components/admin/EsqueletoDeListado";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = { title: "Inventario · Administración · Rodar" };

export default function InventarioDeAdmin({ searchParams }: PageProps<"/admin/inventario">) {
  return (
    <ContenedorDePagina
      ancho="amplio"
      sobretitulo="Administración"
      titulo="Inventario"
      descripcion="Edita las existencias, publica u oculta productos y cambia el estado físico de las bicicletas de alquiler."
    >
      <Suspense fallback={<EsqueletoDeListado etiqueta="Cargando el inventario…" />}>
        <ContenedorDeInventario parametros={searchParams} />
      </Suspense>
    </ContenedorDePagina>
  );
}
