import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { clasesDeBoton, type TamanoDeBoton, type VarianteDeBoton } from "./clasesDeBoton";

type PropiedadesDeBoton = Omit<ComponentPropsWithoutRef<"button">, "className" | "children"> & {
  variante?: VarianteDeBoton;
  tamano?: TamanoDeBoton;
  anchoCompleto?: boolean;
  /** Mientras es true el botón se desactiva y avisa que está ocupado. */
  cargando?: boolean;
  /** Solo para margen o posición dentro de un contenedor, nunca para cambiar su aspecto. */
  className?: string;
  children: ReactNode;
};

/** Botón de acción (envía formularios, abre paneles). Para navegar usa BotonEnlace. */
export default function Boton({
  variante = "primario",
  tamano = "normal",
  anchoCompleto = false,
  cargando = false,
  className,
  children,
  type = "button",
  disabled,
  ...propiedadesDelBoton
}: PropiedadesDeBoton) {
  return (
    <button
      type={type}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      className={clasesDeBoton({ variante, tamano, anchoCompleto, claseAdicional: className })}
      {...propiedadesDelBoton}
    >
      {cargando && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
