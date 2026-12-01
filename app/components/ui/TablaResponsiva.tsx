import type { ReactNode } from "react";
import EstadoVacio from "./EstadoVacio";
import Tarjeta from "./Tarjeta";
import { unirClases } from "./unirClases";

export type ColumnaDeTabla<Fila> = {
  clave: string;
  titulo: string;
  /** Qué se pinta en la celda de esta fila. */
  celda: (fila: Fila) => ReactNode;
  alinearALaDerecha?: boolean;
};

type PropiedadesDeTablaResponsiva<Fila> = {
  /** Describe la tabla a lectores de pantalla (no se ve). */
  descripcion: string;
  columnas: ColumnaDeTabla<Fila>[];
  filas: Fila[];
  obtenerClave: (fila: Fila) => string;
  /** Qué mostrar si no hay filas. */
  estadoVacio?: ReactNode;
};

/**
 * Tabla en pantallas anchas; lista de tarjetas en el móvil. En cada tarjeta la
 * primera columna hace de título y las demás se muestran como "título: valor".
 */
export default function TablaResponsiva<Fila>({
  descripcion,
  columnas,
  filas,
  obtenerClave,
  estadoVacio = <EstadoVacio titulo="No hay nada que mostrar" />,
}: PropiedadesDeTablaResponsiva<Fila>) {
  if (filas.length === 0) return <>{estadoVacio}</>;

  const [columnaPrincipal, ...columnasSecundarias] = columnas;

  return (
    <>
      <table className="hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">{descripcion}</caption>
        <thead>
          <tr className="border-b border-carbon">
            {columnas.map((columna) => (
              <th
                key={columna.clave}
                scope="col"
                className={unirClases("px-3 py-3 text-sm font-bold", columna.alinearALaDerecha && "text-right")}
              >
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={obtenerClave(fila)} className="border-b border-concreto">
              {columnas.map((columna) => (
                <td key={columna.clave} className={unirClases("px-3 py-3", columna.alinearALaDerecha && "text-right")}>
                  {columna.celda(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={descripcion} className="flex flex-col gap-3 md:hidden">
        {filas.map((fila) => (
          <Tarjeta como="li" relleno="compacto" key={obtenerClave(fila)}>
            <div className="mb-3 font-semibold">{columnaPrincipal.celda(fila)}</div>
            <dl className="flex flex-col gap-2 text-sm">
              {columnasSecundarias.map((columna) => (
                <div key={columna.clave} className="flex items-center justify-between gap-4">
                  <dt className="text-asfalto">{columna.titulo}</dt>
                  <dd>{columna.celda(fila)}</dd>
                </div>
              ))}
            </dl>
          </Tarjeta>
        ))}
      </ul>
    </>
  );
}
