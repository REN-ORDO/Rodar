import { Suspense } from "react";
import Alquiler from "./components/Alquiler";
import BicicletasDestacadas from "./components/BicicletasDestacadas";
import Hero from "./components/Hero";
import ParallaxDeBicicleta from "./components/parallax/ParallaxDeBicicleta";
import Cargando from "./components/ui/Cargando";
import Contenedor from "./components/ui/Contenedor";
import EsqueletoDeTarjetaDeBicicleta from "./components/ui/EsqueletoDeTarjetaDeBicicleta";
import { crearPosicionesDeEsqueletos } from "./components/ui/esqueletos";

/** Tantas como tarjetas muestra BicicletasDestacadas. */
const CANTIDAD_DE_ESQUELETOS_DE_DESTACADAS = 3;
const POSICIONES_DE_ESQUELETOS_DE_DESTACADAS = crearPosicionesDeEsqueletos(CANTIDAD_DE_ESQUELETOS_DE_DESTACADAS);

export default function Inicio() {
  return (
    <>
      <Hero />

      <ParallaxDeBicicleta />

      <Suspense fallback={<CargandoDestacadas />}>
        <BicicletasDestacadas />
      </Suspense>
      <Alquiler />
    </>
  );
}

function CargandoDestacadas() {
  return (
    <Contenedor className="py-seccion">
      <Cargando etiqueta="Cargando bicicletas…">
        <div className="grid gap-4 md:grid-cols-3">
          {POSICIONES_DE_ESQUELETOS_DE_DESTACADAS.map((posicion) => (
            <EsqueletoDeTarjetaDeBicicleta key={posicion} />
          ))}
        </div>
      </Cargando>
    </Contenedor>
  );
}
