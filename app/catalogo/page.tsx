import { Suspense } from "react";
import type { Metadata } from "next";
import ContenedorDelCatalogo from "@/app/components/catalogo/ContenedorDelCatalogo";
import EsqueletoDelCatalogo from "@/app/components/catalogo/EsqueletoDelCatalogo";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = {
  title: "Catálogo · Rodar",
  description: "Bicicletas de montaña, ruta y urbanas, y accesorios para rodar.",
};

export default function PaginaDelCatalogo({ searchParams }: PageProps<"/catalogo">) {
  return (
    <ContenedorDePagina
      sobretitulo="Bicicletas Rodar"
      titulo="Encuentra tu ritmo."
      descripcion="Montaña, ruta y ciudad: busca por nombre o filtra por categoría."
    >
      {/* Los filtros viajan en la dirección (searchParams): se leen dentro de Suspense para que el título salga al instante. */}
      <Suspense fallback={<EsqueletoDelCatalogo />}>
        <ContenedorDelCatalogo parametros={searchParams} />
      </Suspense>
    </ContenedorDePagina>
  );
}
