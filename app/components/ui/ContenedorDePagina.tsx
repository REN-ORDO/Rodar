import type { ReactNode } from "react";
import Contenedor from "./Contenedor";
import EncabezadoDeBloque from "./EncabezadoDeBloque";

type PropiedadesDeContenedorDePagina = {
  /** El h1 de la página: uno por página. */
  titulo: string;
  sobretitulo?: string;
  descripcion?: string;
  /** Botones o enlaces a la derecha del título (por ejemplo "Volver al catálogo"). */
  acciones?: ReactNode;
  ancho?: "contenido" | "amplio";
  children: ReactNode;
};

/** Estructura estándar de una página interior: encabezado con h1 y luego el contenido. */
export default function ContenedorDePagina({
  titulo,
  sobretitulo,
  descripcion,
  acciones,
  ancho = "contenido",
  children,
}: PropiedadesDeContenedorDePagina) {
  return (
    <Contenedor ancho={ancho} relleno="pagina">
      <EncabezadoDeBloque
        como="header"
        nivel="h1"
        titulo={titulo}
        sobretitulo={sobretitulo}
        descripcion={descripcion}
        acciones={acciones}
        separacion="muy_amplia"
      />
      {children}
    </Contenedor>
  );
}
