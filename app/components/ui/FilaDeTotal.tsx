import { formatearPrecio } from "@/lib/dominio/formato";

type PropiedadesDeFilaDeTotal = {
  etiqueta: string;
  valor: number;
};

/** "Total ........ COP 1.850.000": el cierre de carrito, resumen y pedido. Va dentro de un <dl>. */
export default function FilaDeTotal({ etiqueta, valor }: PropiedadesDeFilaDeTotal) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-carbon pt-4">
      <dt className="font-semibold">{etiqueta}</dt>
      <dd className="font-titulos text-2xl font-bold">{formatearPrecio(valor)}</dd>
    </div>
  );
}
