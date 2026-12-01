import { Suspense } from "react";
import type { Metadata } from "next";
import ContenedorDelCheckout from "@/app/components/checkout/ContenedorDelCheckout";
import EsqueletoDelCarrito from "@/app/components/carrito/EsqueletoDelCarrito";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = {
  title: "Finalizar compra · Rodar",
};

export default function PaginaDeCheckout() {
  return (
    <ContenedorDePagina
      sobretitulo="Compra"
      titulo="Hazla tuya."
      descripcion="Revisa tu pedido y déjanos tus datos. Es una compra simulada: no se realiza ningún cobro."
    >
      {/* La sesión se lee de cookies: va dentro de Suspense para que el título salga al instante. */}
      <Suspense fallback={<EsqueletoDelCarrito etiqueta="Preparando tu compra…" />}>
        <ContenedorDelCheckout />
      </Suspense>
    </ContenedorDePagina>
  );
}
