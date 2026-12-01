import MiniaturaDeProducto from "@/app/components/ui/MiniaturaDeProducto";
import { formatearPrecio } from "@/lib/dominio/formato";

export type DatosDeLineaDeResumen = {
  /** Identifica la línea en la lista (el slug o el id de la línea). */
  clave: string;
  nombre: string;
  rutaDeImagen: string | null;
  cantidad: number;
  precioUnitario: number;
};

/** Una línea de solo lectura: foto, nombre, "2 × COP 1.850.000" y subtotal. Sirve en el checkout y en el pedido. */
export default function LineaDeResumen({ nombre, rutaDeImagen, cantidad, precioUnitario }: Omit<DatosDeLineaDeResumen, "clave">) {
  return (
    <li className="flex items-center gap-4 border-b border-concreto py-4 first:pt-0">
      <MiniaturaDeProducto rutaDeImagen={rutaDeImagen} />
      <div className="min-w-0 flex-1">
        <p className="font-titulos text-lg font-bold tracking-tight">{nombre}</p>
        <p className="text-sm text-asfalto">
          {cantidad} × {formatearPrecio(precioUnitario)}
        </p>
      </div>
      <p className="font-semibold">{formatearPrecio(cantidad * precioUnitario)}</p>
    </li>
  );
}
