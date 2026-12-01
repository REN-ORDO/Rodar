import type { ReactNode } from "react";
import Contenedor from "@/app/components/ui/Contenedor";
import Sobretitulo from "@/app/components/ui/Sobretitulo";
import Tarjeta from "@/app/components/ui/Tarjeta";

type PropiedadesDeMarcoDeAutenticacion = {
  /** El h1 de la página. */
  titulo: string;
  sobretitulo: string;
  descripcion: string;
  children: ReactNode;
};

/** Columna estrecha con título y tarjeta: la comparten /login y /registro. */
export default function MarcoDeAutenticacion({
  titulo,
  sobretitulo,
  descripcion,
  children,
}: PropiedadesDeMarcoDeAutenticacion) {
  return (
    <Contenedor relleno="pagina">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <header>
          <Sobretitulo>{sobretitulo}</Sobretitulo>
          <h1 className="mt-2 font-titulos text-titular">{titulo}</h1>
          <p className="mt-4 text-asfalto">{descripcion}</p>
        </header>
        <Tarjeta relleno="amplio">{children}</Tarjeta>
      </div>
    </Contenedor>
  );
}
