import type { ReactNode } from "react";
import EncabezadoDeBloque from "@/app/components/ui/EncabezadoDeBloque";

type PropiedadesDeBloqueDeCuenta = {
  /** Se usa para enlazar el título (h2) con su sección. */
  id: string;
  titulo: string;
  children: ReactNode;
};

/** Una sección de /cuenta (perfil, pedidos, reservas) con su título. */
export default function BloqueDeCuenta({ id, titulo, children }: PropiedadesDeBloqueDeCuenta) {
  const idDelTitulo = `${id}-titulo`;

  return (
    <section aria-labelledby={idDelTitulo}>
      <EncabezadoDeBloque
        nivel="h2"
        idDelTitulo={idDelTitulo}
        titulo={titulo}
        tamanoDelTitulo="grande"
        separacion="media"
      />
      {children}
    </section>
  );
}
