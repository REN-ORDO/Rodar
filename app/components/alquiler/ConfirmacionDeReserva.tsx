import { Check } from "lucide-react";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import Contenedor from "@/app/components/ui/Contenedor";
import EtiquetaDeEstadoDeReserva from "@/app/components/ui/EtiquetaDeEstadoDeReserva";
import { contarPeriodosEntre } from "@/lib/dominio/alquilerFechas";
import type { DetalleDeReserva } from "@/lib/dominio/alquilerReserva";
import { identificadorCorto } from "@/lib/dominio/identificadores";
import { ESTADO_RESERVA, type EstadoDeReserva } from "@/lib/dominio/reserva";
import { RUTAS } from "@/lib/dominio/rutas";
import ResumenDeAlquiler from "./ResumenDeAlquiler";

type TextosDeLaReserva = {
  titulo: string;
  mensaje: string;
  /** Solo las reservas vigentes celebran con el check animado. */
  mostrarCheck: boolean;
};

const TEXTOS_POR_ESTADO: Record<EstadoDeReserva, TextosDeLaReserva> = {
  [ESTADO_RESERVA.CONFIRMADA]: {
    titulo: "¡Todo listo para rodar!",
    mensaje: "Tu reserva está confirmada. Pasa por la tienda a la hora de recogida y llévate tu bici.",
    mostrarCheck: true,
  },
  [ESTADO_RESERVA.ACTIVA]: {
    titulo: "¡Todo listo para rodar!",
    mensaje: "Tu bici ya está contigo. Devuélvela en la tienda a la hora indicada.",
    mostrarCheck: true,
  },
  [ESTADO_RESERVA.COMPLETADA]: {
    titulo: "Reserva completada",
    mensaje: "Gracias por rodar con nosotros. ¡Te esperamos en tu próxima aventura!",
    mostrarCheck: false,
  },
  [ESTADO_RESERVA.CANCELADA]: {
    titulo: "Reserva cancelada",
    mensaje: "Esta reserva fue cancelada y la bici quedó libre. Puedes hacer una nueva cuando quieras.",
    mostrarCheck: false,
  },
};

/**
 * Confirmación de una reserva: título, mensaje según el estado y resumen con
 * la unidad asignada, el rango en hora de Bogotá y el punto de recogida. Presentacional.
 */
export default function ConfirmacionDeReserva({ reserva }: { reserva: DetalleDeReserva }) {
  const textos = TEXTOS_POR_ESTADO[reserva.estado];

  return (
    <Contenedor relleno="pagina">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-8 text-center">
        <header className="flex flex-col items-center gap-4">
          {textos.mostrarCheck && (
            // El check entra en 300 ms con escala y opacidad (solo transform y opacity).
            <span
              aria-hidden="true"
              className="grid size-20 place-items-center rounded-full bg-lima text-carbon motion-safe:transition-[opacity,scale] motion-safe:duration-300 motion-safe:starting:scale-50 motion-safe:starting:opacity-0"
            >
              <Check className="size-10" strokeWidth={3} />
            </span>
          )}
          <h1 className="font-titulos text-titular">{textos.titulo}</h1>
          <p className="max-w-prose text-asfalto">{textos.mensaje}</p>
        </header>

        <div className="w-full text-left">
          <ResumenDeAlquiler
            nombreDeLaBicicleta={reserva.nombreDeLaBicicleta}
            rutaDeImagen={reserva.rutaDeImagenDeLaBicicleta}
            inicioIso={reserva.inicio}
            finIso={reserva.fin}
            tipoDeTarifa={reserva.tipoDeTarifa}
            cantidadDePeriodos={contarPeriodosEntre(reserva.inicio, reserva.fin, reserva.tipoDeTarifa)}
            total={reserva.total}
            datosAdicionales={[
              { titulo: "Reserva", valor: identificadorCorto(reserva.id) },
              { titulo: "Estado", valor: <EtiquetaDeEstadoDeReserva estado={reserva.estado} /> },
              { titulo: "Bicicleta asignada", valor: reserva.etiquetaDeLaUnidad },
            ]}
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <BotonEnlace href={RUTAS.cuenta}>Ver mis reservas</BotonEnlace>
          <BotonEnlace href={RUTAS.alquiler} variante="secundario">
            Alquilar otra bici
          </BotonEnlace>
        </div>
      </div>
    </Contenedor>
  );
}
