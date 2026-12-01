import type { ReactNode } from "react";
import { unirClases } from "./unirClases";

type RellenoDeTarjeta = "ninguno" | "compacto" | "normal" | "amplio";
type EtiquetaDeTarjeta = "div" | "section" | "article" | "aside" | "li" | "header";

const CLASES_POR_RELLENO: Record<RellenoDeTarjeta, string> = {
  ninguno: "",
  compacto: "p-4",
  normal: "p-5",
  amplio: "p-6",
};

type PropiedadesDeTarjeta = {
  relleno?: RellenoDeTarjeta;
  /** Etiqueta HTML con la que se pinta ("li" dentro de una lista, "article" para contenido independiente). */
  como?: EtiquetaDeTarjeta;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Para lo que no es de la marca: posición, overflow, flex... */
  className?: string;
  children: ReactNode;
};

/**
 * Caja blanca con borde y radio de la marca. Es la única definición de
 * "tarjeta": paneles, filas de lista en móvil, resúmenes y esqueletos la usan.
 *
 *   <Tarjeta relleno="amplio" aria-label="Resumen del pedido">...</Tarjeta>
 */
export default function Tarjeta({
  relleno = "normal",
  como: Etiqueta = "div",
  className,
  children,
  ...atributosDeAccesibilidad
}: PropiedadesDeTarjeta) {
  return (
    <Etiqueta
      className={unirClases("rounded-tarjeta border border-concreto bg-white", CLASES_POR_RELLENO[relleno], className)}
      {...atributosDeAccesibilidad}
    >
      {children}
    </Etiqueta>
  );
}
