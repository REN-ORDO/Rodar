import Contenedor from "@/app/components/ui/Contenedor";
import Logotipo from "@/app/components/ui/Logotipo";
import BotonDelCarrito from "./carrito/BotonDelCarrito";
import EnlaceDeNavegacion from "./EnlaceDeNavegacion";
import MenuMovil from "./MenuMovil";
import { ENLACES_DEL_MENU } from "./enlacesDelMenu";

export default function Encabezado() {
  return (
    <header className="border-b border-concreto">
      <Contenedor className="flex items-center justify-between gap-4 py-3">
        <Logotipo />

        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          {ENLACES_DEL_MENU.map((enlace) => (
            <EnlaceDeNavegacion key={enlace.href} href={enlace.href}>
              {enlace.texto}
            </EnlaceDeNavegacion>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <BotonDelCarrito />
          <MenuMovil enlaces={ENLACES_DEL_MENU} />
        </div>
      </Contenedor>
    </header>
  );
}
