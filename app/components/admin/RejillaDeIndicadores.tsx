import { Bike, CalendarCheck, CalendarClock, PackageCheck, ReceiptText, Wrench, type LucideIcon } from "lucide-react";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import type { IndicadoresDelPanel } from "@/lib/dominio/administracion";
import { formatearCantidad, formatearPrecio } from "@/lib/dominio/formato";
import { ESTADO_RESERVA } from "@/lib/dominio/reserva";
import { RUTAS, rutaDeReservasConEstado } from "@/lib/dominio/rutas";
import TarjetaDeIndicador from "./TarjetaDeIndicador";

type IndicadorParaMostrar = {
  titulo: string;
  /** Ya formateado: "COP 4.200.000", "12". */
  valor: string;
  descripcion: string;
  Icono: LucideIcon;
  /** Camino al detalle de la cifra; no todas tienen uno. */
  enlace?: { texto: string; href: string };
};

/** Qué tarjetas tiene el panel y en qué orden: agregar una cifra es agregar un elemento aquí. */
function armarIndicadores(indicadores: IndicadoresDelPanel): IndicadorParaMostrar[] {
  return [
    {
      titulo: "Ventas del mes",
      valor: formatearPrecio(indicadores.ventasDelMes),
      descripcion: "Suma de los pedidos confirmados desde el día 1 del mes.",
      Icono: ReceiptText,
      enlace: { texto: "Ver ventas", href: RUTAS.adminVentas },
    },
    {
      titulo: "Pedidos del mes",
      valor: formatearCantidad(indicadores.pedidosDelMes),
      descripcion: "Compras confirmadas este mes. Las canceladas no cuentan.",
      Icono: PackageCheck,
    },
    {
      titulo: "Reservas por entregar",
      valor: formatearCantidad(indicadores.reservasPorEntregar),
      descripcion: "Reservas confirmadas que esperan que entregues la bicicleta.",
      Icono: CalendarClock,
      enlace: { texto: "Ver por entregar", href: rutaDeReservasConEstado(ESTADO_RESERVA.CONFIRMADA) },
    },
    {
      titulo: "Reservas en curso",
      valor: formatearCantidad(indicadores.reservasActivas),
      descripcion: "Bicicletas que están afuera y todavía no han vuelto.",
      Icono: Bike,
      enlace: { texto: "Ver en curso", href: rutaDeReservasConEstado(ESTADO_RESERVA.ACTIVA) },
    },
    {
      titulo: "Alquileres completados del mes",
      valor: `${formatearCantidad(indicadores.reservasCompletadasDelMes)} · ${formatearPrecio(indicadores.ingresosPorAlquilerDelMes)}`,
      descripcion: "Reservas ya recibidas de vuelta, con lo que sumaron en alquiler.",
      Icono: CalendarCheck,
      enlace: { texto: "Ver completadas", href: rutaDeReservasConEstado(ESTADO_RESERVA.COMPLETADA) },
    },
    {
      titulo: "Bicicletas en mantenimiento",
      valor: formatearCantidad(indicadores.unidadesEnMantenimiento),
      descripcion: "Unidades de alquiler en el taller: no se pueden entregar.",
      Icono: Wrench,
      enlace: { texto: "Ver inventario", href: RUTAS.adminInventario },
    },
  ];
}

/** Las cifras del panel. Presentacional: solo recibe los números ya calculados. */
export default function RejillaDeIndicadores({ indicadores }: { indicadores: IndicadoresDelPanel }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {armarIndicadores(indicadores).map(({ titulo, valor, descripcion, Icono, enlace }) => (
        <li key={titulo} className="flex">
          <TarjetaDeIndicador titulo={titulo} valor={valor} descripcion={descripcion} Icono={Icono}>
            {enlace && (
              <BotonEnlace href={enlace.href} variante="texto">
                {enlace.texto}
              </BotonEnlace>
            )}
          </TarjetaDeIndicador>
        </li>
      ))}
    </ul>
  );
}
