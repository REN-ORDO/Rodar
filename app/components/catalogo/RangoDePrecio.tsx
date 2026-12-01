"use client";

import { useState, type KeyboardEvent } from "react";
import Campo from "@/app/components/ui/Campo";
import {
  PASO_DEL_RANGO_DE_PRECIO,
  PRECIO_MAXIMO_DEL_RANGO,
  ordenarRangoDePrecio,
  type FiltrosDelCatalogo,
} from "@/lib/dominio/catalogo";
import { formatearPrecio } from "@/lib/dominio/formato";

type RangoDePrecioAplicado = Pick<FiltrosDelCatalogo, "precioMinimo" | "precioMaximo">;

type PropiedadesDeRangoDePrecio = RangoDePrecioAplicado & {
  alConfirmar: (rango: RangoDePrecioAplicado) => void;
};

const PRECIO_MINIMO_DEL_RANGO = 0;

function soloDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

/** "" o "0" significan "sin límite". */
function leerPrecioEscrito(texto: string): number | undefined {
  const precio = Number(texto);
  return precio > 0 ? precio : undefined;
}

function limitarAlRango(precio: number): number {
  return Math.min(Math.max(precio, PRECIO_MINIMO_DEL_RANGO), PRECIO_MAXIMO_DEL_RANGO);
}

function calcularPorcentaje(precio: number): number {
  return (precio / PRECIO_MAXIMO_DEL_RANGO) * 100;
}

/**
 * Precio mínimo y máximo con dos campos y un control de rango de dos tiradores.
 * Mientras la persona escribe o arrastra solo cambia el estado local; el filtro
 * se confirma al terminar (soltar el tirador, salir del campo o Enter), para no
 * recargar la lista con cada pixel. Con el tirador máximo al tope no hay techo.
 * Quien lo use debe darle `key` con el rango aplicado, así se reinicia cuando
 * el filtro cambia desde otro lado (un chip, "Limpiar").
 */
export default function RangoDePrecio({ precioMinimo, precioMaximo, alConfirmar }: PropiedadesDeRangoDePrecio) {
  const [textoMinimo, setTextoMinimo] = useState(precioMinimo === undefined ? "" : String(precioMinimo));
  const [textoMaximo, setTextoMaximo] = useState(precioMaximo === undefined ? "" : String(precioMaximo));

  const minimoDelControl = limitarAlRango(Number(textoMinimo));
  const maximoDelControl = textoMaximo === "" ? PRECIO_MAXIMO_DEL_RANGO : limitarAlRango(Number(textoMaximo));

  function confirmar() {
    const rango = ordenarRangoDePrecio(leerPrecioEscrito(textoMinimo), leerPrecioEscrito(textoMaximo));
    const noCambio = rango.precioMinimo === precioMinimo && rango.precioMaximo === precioMaximo;
    if (!noCambio) alConfirmar(rango);
  }

  function confirmarConEnter(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key !== "Enter") return;
    evento.preventDefault();
    confirmar();
  }

  function moverMinimo(valor: number) {
    const minimo = Math.min(valor, maximoDelControl - PASO_DEL_RANGO_DE_PRECIO);
    setTextoMinimo(minimo <= PRECIO_MINIMO_DEL_RANGO ? "" : String(minimo));
  }

  function moverMaximo(valor: number) {
    const maximo = Math.max(valor, minimoDelControl + PASO_DEL_RANGO_DE_PRECIO);
    setTextoMaximo(maximo >= PRECIO_MAXIMO_DEL_RANGO ? "" : String(maximo));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-objetivo">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-concreto" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 bg-carbon"
          style={{ left: `${calcularPorcentaje(minimoDelControl)}%`, right: `${100 - calcularPorcentaje(maximoDelControl)}%` }}
        />
        <input
          type="range"
          aria-label="Precio mínimo"
          aria-valuetext={formatearPrecio(minimoDelControl)}
          min={PRECIO_MINIMO_DEL_RANGO}
          max={PRECIO_MAXIMO_DEL_RANGO}
          step={PASO_DEL_RANGO_DE_PRECIO}
          value={minimoDelControl}
          onChange={(evento) => moverMinimo(Number(evento.target.value))}
          onPointerUp={confirmar}
          onKeyUp={confirmar}
          onBlur={confirmar}
          className="control-de-rango"
        />
        <input
          type="range"
          aria-label="Precio máximo"
          aria-valuetext={textoMaximo === "" ? `${formatearPrecio(maximoDelControl)} o más` : formatearPrecio(maximoDelControl)}
          min={PRECIO_MINIMO_DEL_RANGO}
          max={PRECIO_MAXIMO_DEL_RANGO}
          step={PASO_DEL_RANGO_DE_PRECIO}
          value={maximoDelControl}
          onChange={(evento) => moverMaximo(Number(evento.target.value))}
          onPointerUp={confirmar}
          onKeyUp={confirmar}
          onBlur={confirmar}
          className="control-de-rango"
        />
      </div>

      <div className="flex justify-between text-sm text-asfalto">
        <span>{formatearPrecio(PRECIO_MINIMO_DEL_RANGO)}</span>
        <span>{formatearPrecio(PRECIO_MAXIMO_DEL_RANGO)}+</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Campo
          etiqueta="Mínimo (COP)"
          inputMode="numeric"
          placeholder="Mínimo"
          value={textoMinimo}
          onChange={(evento) => setTextoMinimo(soloDigitos(evento.target.value))}
          onBlur={confirmar}
          onKeyDown={confirmarConEnter}
        />
        <Campo
          etiqueta="Máximo (COP)"
          inputMode="numeric"
          placeholder="Máximo"
          value={textoMaximo}
          onChange={(evento) => setTextoMaximo(soloDigitos(evento.target.value))}
          onBlur={confirmar}
          onKeyDown={confirmarConEnter}
        />
      </div>
    </div>
  );
}
