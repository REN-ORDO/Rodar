import Contenedor from "@/app/components/ui/Contenedor";
import Logotipo from "@/app/components/ui/Logotipo";

export default function PieDePagina() {
  return (
    <footer className="bg-carbon text-tiza">
      <Contenedor className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6">
        <Logotipo conIcono={false} etiquetaAccesible="Rodar, volver al inicio" className="text-lima" />
        <p>Siempre hay una nueva ruta.</p>
      </Contenedor>
    </footer>
  );
}
