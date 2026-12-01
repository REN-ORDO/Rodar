import { Suspense } from "react";
import type { Metadata } from "next";
import ListadoDeAlquiler from "@/app/components/alquiler/ListadoDeAlquiler";
import Cargando from "@/app/components/ui/Cargando";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";
import EsqueletoDeTarjetaDeBicicleta from "@/app/components/ui/EsqueletoDeTarjetaDeBicicleta";
import { crearPosicionesDeEsqueletos } from "@/app/components/ui/esqueletos";

export const metadata: Metadata = { title: "Alquiler de bicicletas · Rodar" };

const ESQUELETOS_DE_LA_LISTA = crearPosicionesDeEsqueletos(3);

export default function PaginaDeAlquiler() {
  return (
    <ContenedorDePagina
      sobretitulo="Alquiler de bicicletas"
      titulo="Tu próxima aventura, por horas."
      descripcion="Elige una bici, escoge día y hora, y recógela en la tienda. Alquila por horas o por días."
    >
      <Suspense fallback={<CargandoDeLaLista />}>
        <ListadoDeAlquiler />
      </Suspense>
    </ContenedorDePagina>
  );
}

function CargandoDeLaLista() {
  return (
    <Cargando etiqueta="Cargando bicicletas…">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ESQUELETOS_DE_LA_LISTA.map((posicion) => (
          <EsqueletoDeTarjetaDeBicicleta key={posicion} />
        ))}
      </div>
    </Cargando>
  );
}
