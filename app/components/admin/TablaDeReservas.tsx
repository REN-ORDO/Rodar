import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstadoDeReserva from "@/app/components/ui/EtiquetaDeEstadoDeReserva";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import type { ReservaDeAdmin } from "@/lib/dominio/administracion";
import { formatearFechaYHora, formatearPrecio } from "@/lib/dominio/formato";
import AccionDeReserva from "./AccionDeReserva";

function describirReserva({ nombreDelCliente, etiquetaDeLaUnidad }: ReservaDeAdmin): string {
  return `${nombreDelCliente} · ${etiquetaDeLaUnidad}`;
}

const COLUMNAS: ColumnaDeTabla<ReservaDeAdmin>[] = [
  {
    clave: "cliente",
    titulo: "Cliente",
    celda: ({ nombreDelCliente }) => nombreDelCliente,
  },
  {
    clave: "bicicleta",
    titulo: "Bicicleta",
    celda: ({ etiquetaDeLaUnidad }) => etiquetaDeLaUnidad,
  },
  {
    clave: "periodo",
    titulo: "Periodo",
    celda: ({ reserva }) => (
      <div className="text-sm">
        <p>Desde: {formatearFechaYHora(reserva.inicio)}</p>
        <p>Hasta: {formatearFechaYHora(reserva.fin)}</p>
      </div>
    ),
  },
  {
    clave: "total",
    titulo: "Total",
    alinearALaDerecha: true,
    celda: ({ reserva }) => formatearPrecio(reserva.total),
  },
  {
    clave: "estado",
    titulo: "Estado",
    celda: ({ reserva }) => <EtiquetaDeEstadoDeReserva estado={reserva.estado} />,
  },
  {
    clave: "accion",
    titulo: "Acción",
    celda: (reservaDeAdmin) => (
      <AccionDeReserva
        reservaId={reservaDeAdmin.reserva.id}
        estado={reservaDeAdmin.reserva.estado}
        descripcionDeLaReserva={describirReserva(reservaDeAdmin)}
      />
    ),
  },
];

/** Reservas de alquiler con el botón para entregar o recibir según su estado. */
export default function TablaDeReservas({ reservas }: { reservas: ReservaDeAdmin[] }) {
  return (
    <TablaResponsiva
      descripcion="Reservas de alquiler"
      columnas={COLUMNAS}
      filas={reservas}
      obtenerClave={({ reserva }) => reserva.id}
      estadoVacio={
        <EstadoVacio
          titulo="No hay reservas con ese estado"
          descripcion="Cuando alguien reserve una bicicleta aparecerá aquí. Si filtraste por estado, prueba con otro."
        />
      }
    />
  );
}
