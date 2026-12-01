import { Suspense } from "react";
import type { Metadata } from "next";
import ContenedorDeBicicleta from "@/app/components/catalogo/ContenedorDeBicicleta";
import EsqueletoDeBicicleta from "@/app/components/catalogo/EsqueletoDeBicicleta";

export const metadata: Metadata = {
  title: "Bicicleta · Rodar",
};

export default function PaginaDeBicicleta({ params }: PageProps<"/bicicletas/[slug]">) {
  // El slug llega como promesa: se lee dentro de Suspense para que la página no bloquee mientras tanto.
  return (
    <Suspense fallback={<EsqueletoDeBicicleta />}>
      <ContenedorDeBicicleta parametros={params} />
    </Suspense>
  );
}
