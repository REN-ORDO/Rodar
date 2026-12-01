import type { ReactNode } from "react";
import Contenedor from "./Contenedor";
import EncabezadoDeBloque from "./EncabezadoDeBloque";

type PropiedadesDeSeccion = {
  /** Se usa también como destino de enlaces internos (#id). */
  id?: string;
  titulo: string;
  sobretitulo?: string;
  descripcion?: string;
  /** Enlaces o botones alineados con el título (por ejemplo "Ver todo"). */
  acciones?: ReactNode;
  children: ReactNode;
};

/** Bloque de una página con su título (h2) y espaciado vertical estándar. */
export default function Seccion({ id, titulo, sobretitulo, descripcion, acciones, children }: PropiedadesDeSeccion) {
  const idDelTitulo = id ? `${id}-titulo` : undefined;

  return (
    <section id={id} aria-labelledby={idDelTitulo}>
      <Contenedor className="py-seccion">
        <EncabezadoDeBloque
          nivel="h2"
          idDelTitulo={idDelTitulo}
          titulo={titulo}
          sobretitulo={sobretitulo}
          descripcion={descripcion}
          acciones={acciones}
        />
        {children}
      </Contenedor>
    </section>
  );
}
