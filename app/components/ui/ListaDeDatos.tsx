import type { ReactNode } from "react";

export type DatoDeLista = {
  titulo: string;
  valor: ReactNode;
};

type PropiedadesDeListaDeDatos = {
  datos: DatoDeLista[];
};

/** Pares "título: valor" (resumen de una reserva, datos del perfil). Cada fila separada por una línea. */
export default function ListaDeDatos({ datos }: PropiedadesDeListaDeDatos) {
  return (
    <dl className="flex flex-col">
      {datos.map((dato) => (
        <div
          key={dato.titulo}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-concreto py-3 last:border-b-0"
        >
          <dt className="text-sm text-asfalto">{dato.titulo}</dt>
          <dd className="text-right font-semibold">{dato.valor}</dd>
        </div>
      ))}
    </dl>
  );
}
