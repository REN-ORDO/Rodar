import { Suspense } from "react";
import type { Metadata } from "next";
import ContenedorDelPedido from "@/app/components/checkout/ContenedorDelPedido";
import EsqueletoDelCarrito from "@/app/components/carrito/EsqueletoDelCarrito";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = {
  title: "Tu pedido · Rodar",
};

export default function PaginaDelPedido({ params }: PageProps<"/pedidos/[id]">) {
  return (
    <ContenedorDePagina sobretitulo="Compra" titulo="Tu pedido">
      {/* El pedido es privado: se lee con la sesión (cookies), dentro de Suspense. */}
      <Suspense fallback={<EsqueletoDelCarrito etiqueta="Cargando tu pedido…" />}>
        <ContenedorDelPedido parametros={params} />
      </Suspense>
    </ContenedorDePagina>
  );
}
