"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import PanelLateral from "@/app/components/ui/PanelLateral";
import EnlaceDeNavegacion from "./EnlaceDeNavegacion";
import type { EnlaceDelMenu } from "./enlacesDelMenu";

/** Botón de hamburguesa + panel con los enlaces. Solo se ve por debajo de 768 px. */
export default function MenuMovil({ enlaces }: { enlaces: EnlaceDelMenu[] }) {
  const [estaAbierto, setEstaAbierto] = useState(false);
  const cerrarMenu = () => setEstaAbierto(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setEstaAbierto(true)}
        aria-label="Abrir menú"
        aria-expanded={estaAbierto}
        className="inline-flex size-objetivo items-center justify-center rounded-control hover:bg-concreto"
      >
        <Menu aria-hidden="true" className="size-6" />
      </button>

      <PanelLateral abierto={estaAbierto} alCerrar={cerrarMenu} titulo="Menú" lado="izquierda">
        <nav aria-label="Navegación principal (móvil)">
          <ul className="flex flex-col">
            {enlaces.map((enlace) => (
              <li key={enlace.href} className="border-b border-concreto">
                <EnlaceDeNavegacion href={enlace.href} alNavegar={cerrarMenu} className="w-full text-lg">
                  {enlace.texto}
                </EnlaceDeNavegacion>
              </li>
            ))}
          </ul>
        </nav>
      </PanelLateral>
    </div>
  );
}
