"use client";

import { useActionState, useState } from "react";
import { cambiarEstadoDeReserva } from "@/app/admin/reservas/acciones";
import Aviso from "@/app/components/ui/Aviso";
import Boton from "@/app/components/ui/Boton";
import BotonDeEnvio from "@/app/components/ui/BotonDeEnvio";
import { ESTADO_INICIAL_DE_FORMULARIO } from "@/app/components/ui/estadoDeFormulario";
import Modal from "@/app/components/ui/Modal";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { ESTADO_RESERVA, type EstadoDeReserva } from "@/lib/dominio/reserva";

type CambioDeEstadoDeReserva = {
  nuevoEstado: EstadoDeReserva;
  textoDelBoton: string;
  tituloDelDialogo: string;
  /** Pregunta de confirmación; recibe quién y qué bicicleta para que no haya duda de a cuál reserva afecta. */
  pregunta: (descripcionDeLaReserva: string) => string;
  consecuencia: string;
  textoDeConfirmacion: string;
};

/** Solo dos pasos tiene el administrador: entregar lo confirmado y recibir lo que está en curso. */
const CAMBIO_POR_ESTADO_ACTUAL: Partial<Record<EstadoDeReserva, CambioDeEstadoDeReserva>> = {
  [ESTADO_RESERVA.CONFIRMADA]: {
    nuevoEstado: ESTADO_RESERVA.ACTIVA,
    textoDelBoton: "Entregar",
    tituloDelDialogo: "Entregar bicicleta",
    pregunta: (descripcion) => `¿Entregar la bicicleta de esta reserva? ${descripcion}`,
    consecuencia: "La reserva pasará de Confirmada a En curso. Este paso no se puede deshacer.",
    textoDeConfirmacion: "Sí, entregar",
  },
  [ESTADO_RESERVA.ACTIVA]: {
    nuevoEstado: ESTADO_RESERVA.COMPLETADA,
    textoDelBoton: "Recibir",
    tituloDelDialogo: "Recibir bicicleta",
    pregunta: (descripcion) => `¿Recibir de vuelta la bicicleta de esta reserva? ${descripcion}`,
    consecuencia: "La reserva pasará de En curso a Completada y la bicicleta quedará libre. Este paso no se puede deshacer.",
    textoDeConfirmacion: "Sí, recibir",
  },
};

type PropiedadesDeAccionDeReserva = {
  reservaId: string;
  estado: EstadoDeReserva;
  /** Quién y qué bicicleta: "Ana Pérez · Trail X1 #2". */
  descripcionDeLaReserva: string;
};

/**
 * Botón principal de una reserva (Entregar o Recibir) con confirmación en una
 * ventana. Guarda el cambio que se está confirmando para que, aunque la lista
 * se refresque detrás con el nuevo estado, el mensaje de éxito siga a la vista.
 */
export default function AccionDeReserva({ reservaId, estado, descripcionDeLaReserva }: PropiedadesDeAccionDeReserva) {
  const [cambioEnConfirmacion, setCambioEnConfirmacion] = useState<CambioDeEstadoDeReserva | null>(null);
  const cambioDisponible = CAMBIO_POR_ESTADO_ACTUAL[estado];

  return (
    <>
      {cambioDisponible ? (
        <Boton onClick={() => setCambioEnConfirmacion(cambioDisponible)} aria-label={`${cambioDisponible.textoDelBoton}: ${descripcionDeLaReserva}`}>
          {cambioDisponible.textoDelBoton}
        </Boton>
      ) : (
        <span className="text-sm text-asfalto">Sin acciones</span>
      )}

      <Modal
        abierto={cambioEnConfirmacion !== null}
        alCerrar={() => setCambioEnConfirmacion(null)}
        titulo={cambioEnConfirmacion?.tituloDelDialogo ?? ""}
      >
        {cambioEnConfirmacion && (
          <ConfirmacionDeCambio
            reservaId={reservaId}
            cambio={cambioEnConfirmacion}
            descripcionDeLaReserva={descripcionDeLaReserva}
            alCerrar={() => setCambioEnConfirmacion(null)}
          />
        )}
      </Modal>
    </>
  );
}

type PropiedadesDeConfirmacionDeCambio = {
  reservaId: string;
  cambio: CambioDeEstadoDeReserva;
  descripcionDeLaReserva: string;
  alCerrar: () => void;
};

/** Contenido del diálogo. Vive solo mientras está abierto, así cada apertura empieza sin mensajes viejos. */
function ConfirmacionDeCambio({ reservaId, cambio, descripcionDeLaReserva, alCerrar }: PropiedadesDeConfirmacionDeCambio) {
  const [estadoDelEnvio, ejecutarCambio] = useActionState(cambiarEstadoDeReserva, ESTADO_INICIAL_DE_FORMULARIO);

  if (estadoDelEnvio.resultado === "exito") {
    return (
      <div className="flex flex-col gap-4">
        <Aviso tono="exito">{estadoDelEnvio.mensaje}</Aviso>
        <Boton onClick={alCerrar} anchoCompleto>
          Listo
        </Boton>
      </div>
    );
  }

  return (
    <form action={ejecutarCambio} className="flex flex-col gap-4">
      <input type="hidden" name={CAMPOS_DEL_ADMIN.RESERVA_ID} value={reservaId} />
      <input type="hidden" name={CAMPOS_DEL_ADMIN.NUEVO_ESTADO} value={cambio.nuevoEstado} />
      <p>{cambio.pregunta(descripcionDeLaReserva)}</p>
      <p className="text-sm text-asfalto">{cambio.consecuencia}</p>
      {estadoDelEnvio.resultado === "error" && estadoDelEnvio.mensaje && (
        <Aviso tono="error">{estadoDelEnvio.mensaje}</Aviso>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Boton variante="secundario" onClick={alCerrar}>
          Cancelar
        </Boton>
        <BotonDeEnvio texto={cambio.textoDeConfirmacion} textoEnCurso="Guardando…" />
      </div>
    </form>
  );
}
