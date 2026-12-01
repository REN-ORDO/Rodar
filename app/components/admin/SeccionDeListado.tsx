import type { ReactNode } from "react";
import EncabezadoDeBloque from "@/app/components/ui/EncabezadoDeBloque";

type PropiedadesDeSeccionDeListado = {
  id: string;
  titulo: string;
  descripcion?: string;
  /** Cuántos elementos se ven ("3 de 8 productos"); se anuncia a lectores de pantalla cuando cambia. */
  resumen?: string;
  children: ReactNode;
};

/** Un bloque de una página del panel: título, explicación breve y su lista. */
export default function SeccionDeListado({ id, titulo, descripcion, resumen, children }: PropiedadesDeSeccionDeListado) {
  const idDelTitulo = `${id}-titulo`;

  return (
    <section id={id} aria-labelledby={idDelTitulo}>
      <EncabezadoDeBloque
        nivel="h2"
        idDelTitulo={idDelTitulo}
        titulo={titulo}
        descripcion={descripcion}
        tamanoDelTitulo="mediano"
        separacion="ninguna"
      />
      {resumen && (
        <p role="status" className="mt-2 mb-4 text-sm text-asfalto">
          {resumen}
        </p>
      )}
      {children}
    </section>
  );
}
