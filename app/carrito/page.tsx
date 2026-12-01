import { Suspense } from "react";
import type { Metadata } from "next";
import ContenedorDelCarrito from "@/app/components/carrito/ContenedorDelCarrito";
import EsqueletoDelCarrito from "@/app/components/carrito/EsqueletoDelCarrito";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = {
  title: "Tu carrito · Rodar",
};

export default function PaginaDelCarrito({ searchParams }: PageProps<"/carrito">) {
  return (
    <ContenedorDePagina sobretitulo="Compra" titulo="Tu carrito">
      {/* searchParams se lee dentro de Suspense; el carrito en sí vive en el navegador (localStorage). */}
      <Suspense fallback={<EsqueletoDelCarrito />}>
        <ContenedorDelCarrito parametros={searchParams} />
      </Suspense>
    </ContenedorDePagina>
  );
}
