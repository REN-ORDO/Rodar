"use client";

import { Minus, Plus } from "lucide-react";
import { CANTIDAD_MAXIMA_POR_LINEA } from "@/lib/dominio/constantes";

const CLASES_DE_BOTON =
  "inline-flex size-objetivo items-center justify-center hover:bg-concreto disabled:cursor-not-allowed disabled:opacity-40";

type PropiedadesDeSelectorDeCantidad = {
  valor: number;
  alCambiar: (nuevaCantidad: number) => void;
  /** Para lectores de pantalla: "Cantidad de Trail X1". */
  etiqueta: string;
  minimo?: number;
  maximo?: number;
  deshabilitado?: boolean;
};

/** Control − 1 + (controlado: el padre guarda el valor). Los botones miden 44 px. */
export default function SelectorDeCantidad({
  valor,
  alCambiar,
  etiqueta,
  minimo = 1,
  maximo = CANTIDAD_MAXIMA_POR_LINEA,
  deshabilitado = false,
}: PropiedadesDeSelectorDeCantidad) {
  const estaEnElMinimo = valor <= minimo;
  const estaEnElMaximo = valor >= maximo;

  return (
    <div
      role="group"
      aria-label={etiqueta}
      className="inline-flex items-center overflow-hidden rounded-control border border-asfalto bg-white"
    >
      <button
        type="button"
        className={CLASES_DE_BOTON}
        aria-label="Disminuir cantidad"
        disabled={deshabilitado || estaEnElMinimo}
        onClick={() => alCambiar(valor - 1)}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <output aria-live="polite" className="min-w-10 text-center font-semibold">
        {valor}
      </output>
      <button
        type="button"
        className={CLASES_DE_BOTON}
        aria-label="Aumentar cantidad"
        disabled={deshabilitado || estaEnElMaximo}
        onClick={() => alCambiar(valor + 1)}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
