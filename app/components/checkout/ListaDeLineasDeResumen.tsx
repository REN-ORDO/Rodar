import FilaDeTotal from "@/app/components/ui/FilaDeTotal";
import LineaDeResumen, { type DatosDeLineaDeResumen } from "./LineaDeResumen";

type PropiedadesDeListaDeLineasDeResumen = {
  lineas: DatosDeLineaDeResumen[];
  total: number;
  /** Describe la lista a lectores de pantalla. */
  descripcion: string;
};

/** Lista de líneas de solo lectura con el total al final (resumen del checkout y detalle del pedido). */
export default function ListaDeLineasDeResumen({ lineas, total, descripcion }: PropiedadesDeListaDeLineasDeResumen) {
  return (
    <div className="flex flex-col gap-4">
      <ul aria-label={descripcion}>
        {lineas.map(({ clave, ...datosDeLaLinea }) => (
          <LineaDeResumen key={clave} {...datosDeLaLinea} />
        ))}
      </ul>
      <dl>
        <FilaDeTotal etiqueta="Total" valor={total} />
      </dl>
    </div>
  );
}
