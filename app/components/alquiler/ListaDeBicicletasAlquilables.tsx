import TarjetaDeBicicleta from "@/app/components/ui/TarjetaDeBicicleta";
import { leerTarifasDeAlquiler } from "@/lib/dominio/alquilerPrecio";
import { formatearPrecio } from "@/lib/dominio/formato";
import type { Producto } from "@/lib/dominio/producto";
import { rutaDeAlquilerDeBicicleta } from "@/lib/dominio/rutas";

type PropiedadesDeListaDeBicicletasAlquilables = {
  /** Bicicletas con las dos tarifas de alquiler (ver listarProductosAlquilables). */
  bicicletas: Producto[];
};

/** Cuadrícula de bicicletas alquilables con su tarifa por hora y por día. Presentacional. */
export default function ListaDeBicicletasAlquilables({ bicicletas }: PropiedadesDeListaDeBicicletasAlquilables) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {bicicletas.map((bicicleta) => (
        <li key={bicicleta.id}>
          <TarjetaAlquilable bicicleta={bicicleta} />
        </li>
      ))}
    </ul>
  );
}

function TarjetaAlquilable({ bicicleta }: { bicicleta: Producto }) {
  const tarifas = leerTarifasDeAlquiler(bicicleta);
  if (!tarifas) return null;

  return (
    <TarjetaDeBicicleta
      nombre={bicicleta.nombre}
      especificacion={bicicleta.especificacion}
      precio={tarifas.porHora}
      prefijoDePrecio="Desde"
      sufijoDePrecio="/ hora"
      rutaDeImagen={bicicleta.rutaDeImagen}
      href={rutaDeAlquilerDeBicicleta(bicicleta.slug)}
    >
      <p className="text-sm text-asfalto">
        o <span className="font-semibold text-carbon">{formatearPrecio(tarifas.porDia)}</span> por día
      </p>
    </TarjetaDeBicicleta>
  );
}
