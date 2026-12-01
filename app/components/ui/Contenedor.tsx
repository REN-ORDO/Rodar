import type { ReactNode } from "react";
import { unirClases } from "./unirClases";

type AnchoDeContenedor = "contenido" | "amplio";
type RellenoVertical = "ninguno" | "pagina";
type EtiquetaHtml = "div" | "section" | "header" | "footer" | "nav" | "main" | "article";

const CLASES_POR_ANCHO: Record<AnchoDeContenedor, string> = {
  contenido: "max-w-contenido", // 1200 px de contenido
  amplio: "max-w-amplio", // 1440 px, para tablas y paneles
};

const CLASES_POR_RELLENO: Record<RellenoVertical, string> = {
  ninguno: "",
  pagina: "py-8 md:py-12", // el aire vertical de toda página interior
};

type PropiedadesDeContenedor = {
  ancho?: AnchoDeContenedor;
  /** "pagina" da el espaciado vertical de las páginas interiores (en vez de repetir py-8 md:py-12). */
  relleno?: RellenoVertical;
  /** Etiqueta HTML con la que se pinta, para no anidar divs sin sentido. */
  como?: EtiquetaHtml;
  className?: string;
  children: ReactNode;
};

/** Centra el contenido con el ancho máximo y el margen lateral de la marca. */
export default function Contenedor({
  ancho = "contenido",
  relleno = "ninguno",
  como: Etiqueta = "div",
  className,
  children,
}: PropiedadesDeContenedor) {
  return (
    <Etiqueta className={unirClases("mx-auto w-full px-margen-pagina", CLASES_POR_ANCHO[ancho], CLASES_POR_RELLENO[relleno], className)}>
      {children}
    </Etiqueta>
  );
}
