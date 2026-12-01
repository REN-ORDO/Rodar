import BotonEnlace from "@/app/components/ui/BotonEnlace";
import EnlaceDeTexto from "@/app/components/ui/EnlaceDeTexto";
import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstadoDeReserva from "@/app/components/ui/EtiquetaDeEstadoDeReserva";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import type { ResumenDeReserva } from "@/lib/dominio/alquilerReserva";
import { formatearRangoDeAlquiler } from "@/lib/dominio/alquilerFechas";
import { formatearPrecio } from "@/lib/dominio/formato";
import { RUTAS, rutaDeReserva } from "@/lib/dominio/rutas";

const COLUMNAS: ColumnaDeTabla<ResumenDeReserva>[] = [
  {
    clave: "bicicleta",
    titulo: "Bicicleta",
    celda: (reserva) => (
      <EnlaceDeTexto href={rutaDeReserva(reserva.id)}>{reserva.nombreDeLaBicicleta}</EnlaceDeTexto>
    ),
  },
  { clave: "horario", titulo: "Horario", celda: (reserva) => formatearRangoDeAlquiler(reserva.inicio, reserva.fin) },
  { clave: "total", titulo: "Total", celda: (reserva) => formatearPrecio(reserva.total), alinearALaDerecha: true },
  { clave: "estado", titulo: "Estado", celda: (reserva) => <EtiquetaDeEstadoDeReserva estado={reserva.estado} /> },
];

/** Tabla de "Mis reservas" con estado vacío que invita a alquilar. Presentacional. */
export default function ListaDeReservas({ reservas }: { reservas: ResumenDeReserva[] }) {
  return (
    <TablaResponsiva
      descripcion="Mis reservas"
      columnas={COLUMNAS}
      filas={reservas}
      obtenerClave={(reserva) => reserva.id}
      estadoVacio={
        <EstadoVacio
          titulo="Aún no tienes reservas."
          descripcion="Alquila una bici por horas o por días y tu reserva aparecerá aquí."
        >
          <BotonEnlace href={RUTAS.alquiler}>Ver bicis para alquilar</BotonEnlace>
        </EstadoVacio>
      }
    />
  );
}
