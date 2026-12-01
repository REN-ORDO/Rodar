import FotoDeProducto from "@/app/components/ui/FotoDeProducto";
import ListaDeDatos, { type DatoDeLista } from "@/app/components/ui/ListaDeDatos";
import Tarjeta from "@/app/components/ui/Tarjeta";
import { describirDuracion } from "@/lib/dominio/alquilerPrecio";
import { TARIFAS } from "@/lib/dominio/alquilerTarifas";
import { PUNTO_DE_RECOGIDA } from "@/lib/dominio/constantes";
import { formatearFechaYHora, formatearPrecio } from "@/lib/dominio/formato";
import type { TipoDeTarifa } from "@/lib/dominio/reserva";

/** Tamaños de la foto según el ancho de pantalla (ayuda a next/image a elegir el archivo). */
const TAMANOS_DE_FOTO = "(min-width: 1024px) 400px, 100vw";

const TEXTO_SIN_ELEGIR = "Aún sin elegir";

type PropiedadesDeResumenDeAlquiler = {
  nombreDeLaBicicleta: string;
  rutaDeImagen: string | null;
  /** Instantes ISO; null mientras la persona no ha elegido día y hora. */
  inicioIso: string | null;
  finIso: string | null;
  tipoDeTarifa: TipoDeTarifa;
  cantidadDePeriodos: number;
  total: number;
  /** Filas que van arriba del resumen (por ejemplo estado y unidad en la reserva ya creada). */
  datosAdicionales?: DatoDeLista[];
};

/**
 * Resumen de un alquiler: bicicleta, rango en hora de Bogotá, duración, tarifa,
 * punto de recogida y total. Lo usan el formulario de reserva (en vivo) y la
 * página de la reserva confirmada.
 */
export default function ResumenDeAlquiler({
  nombreDeLaBicicleta,
  rutaDeImagen,
  inicioIso,
  finIso,
  tipoDeTarifa,
  cantidadDePeriodos,
  total,
  datosAdicionales = [],
}: PropiedadesDeResumenDeAlquiler) {
  const datos: DatoDeLista[] = [
    ...datosAdicionales,
    { titulo: "Recogida", valor: inicioIso ? formatearFechaYHora(inicioIso) : TEXTO_SIN_ELEGIR },
    { titulo: "Devolución", valor: finIso ? formatearFechaYHora(finIso) : TEXTO_SIN_ELEGIR },
    { titulo: "Duración", valor: describirDuracion(tipoDeTarifa, cantidadDePeriodos) },
    { titulo: "Tarifa", valor: TARIFAS[tipoDeTarifa].etiqueta },
    { titulo: "Punto de recogida", valor: PUNTO_DE_RECOGIDA },
    // aria-live avisa a los lectores de pantalla cuando el total cambia al ajustar la duración.
    { titulo: "Total", valor: <span aria-live="polite" className="text-xl">{formatearPrecio(total)}</span> },
  ];

  return (
    <Tarjeta como="section" relleno="ninguno" aria-label="Resumen de tu alquiler" className="overflow-hidden">
      <FotoDeProducto
        variante="panoramica"
        rutaDeImagen={rutaDeImagen}
        descripcion={`${nombreDeLaBicicleta}, vista lateral`}
        tamanosDeImagen={TAMANOS_DE_FOTO}
      />
      <div className="p-5">
        <h3 className="mb-2 text-titulo-tarjeta">{nombreDeLaBicicleta}</h3>
        <ListaDeDatos datos={datos} />
      </div>
    </Tarjeta>
  );
}
