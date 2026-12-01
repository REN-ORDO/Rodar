import type { ReactNode } from "react";
import { unirClases } from "./unirClases";

type PropiedadesDeSobretitulo = {
  children: ReactNode;
  /** Para cambiar el color de texto (por ejemplo "text-lima" sobre fondo oscuro). */
  className?: string;
};

/** Texto pequeño en mayúsculas que va encima de un título. */
export default function Sobretitulo({ children, className }: PropiedadesDeSobretitulo) {
  return (
    <p className={unirClases("text-xs font-bold tracking-widest uppercase", className ?? "text-asfalto")}>
      {children}
    </p>
  );
}
