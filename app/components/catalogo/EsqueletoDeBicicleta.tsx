import Cargando from "@/app/components/ui/Cargando";
import Contenedor from "@/app/components/ui/Contenedor";
import Esqueleto from "@/app/components/ui/Esqueleto";

/** Misma disposición que la ficha de producto mientras llegan los datos. */
export default function EsqueletoDeBicicleta() {
  return (
    <Contenedor relleno="pagina">
      <Cargando etiqueta="Cargando la bicicleta…">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Esqueleto className="aspect-2/1 w-full lg:aspect-4/3" />
          <div className="flex flex-col gap-6">
            <Esqueleto className="h-3 w-32" />
            <Esqueleto className="h-16 w-3/4" />
            <Esqueleto className="h-8 w-40" />
            <Esqueleto className="h-24 w-full" />
            <Esqueleto className="h-12 w-72" />
          </div>
        </div>
      </Cargando>
    </Contenedor>
  );
}
