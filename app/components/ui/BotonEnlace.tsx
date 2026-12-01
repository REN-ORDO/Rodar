import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { clasesDeBoton, type TamanoDeBoton, type VarianteDeBoton } from "./clasesDeBoton";

type PropiedadesDeBotonEnlace = Omit<ComponentPropsWithoutRef<typeof Link>, "className" | "children"> & {
  variante?: VarianteDeBoton;
  tamano?: TamanoDeBoton;
  anchoCompleto?: boolean;
  className?: string;
  children: ReactNode;
};

/** Enlace con aspecto de botón: navega a otra ruta. Para acciones usa Boton. */
export default function BotonEnlace({
  variante = "primario",
  tamano = "normal",
  anchoCompleto = false,
  className,
  children,
  ...propiedadesDelEnlace
}: PropiedadesDeBotonEnlace) {
  return (
    <Link
      className={clasesDeBoton({ variante, tamano, anchoCompleto, claseAdicional: className })}
      {...propiedadesDelEnlace}
    >
      {children}
    </Link>
  );
}
