import Esqueleto from "./Esqueleto";
import Tarjeta from "./Tarjeta";

/** Misma silueta que TarjetaDeBicicleta mientras llegan los datos (sin saltos al cargar). */
export default function EsqueletoDeTarjetaDeBicicleta() {
  return (
    <Tarjeta relleno="ninguno" className="overflow-hidden">
      <Esqueleto className="aspect-2/1 w-full rounded-none" />
      <div className="flex flex-col gap-3 p-5">
        <Esqueleto className="h-3 w-24" />
        <Esqueleto className="h-7 w-40" />
        <Esqueleto className="h-5 w-32" />
      </div>
    </Tarjeta>
  );
}
