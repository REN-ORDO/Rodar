import type { ReactNode } from "react";
import Aviso from "@/app/components/ui/Aviso";
import Tarjeta from "@/app/components/ui/Tarjeta";

type PropiedadesDePasoDeReserva = {
  titulo: string;
  descripcion: string;
  /** Mensaje ya redactado para la persona: qué pasó y cómo seguir. */
  mensajeDeError?: string | null;
  children: ReactNode;
};

/**
 * Marco de un paso del formulario de reserva. Al cambiar de paso el marco se
 * vuelve a crear y entra en 200 ms con opacidad y desplazamiento (solo
 * transform y opacity; con "reducir movimiento" no se anima).
 */
export default function PasoDeReserva({ titulo, descripcion, mensajeDeError, children }: PropiedadesDePasoDeReserva) {
  return (
    <Tarjeta
      relleno="amplio"
      className="flex flex-col gap-6 motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:translate-x-4 motion-safe:starting:opacity-0"
    >
      <header>
        <h2 className="text-3xl">{titulo}</h2>
        <p className="mt-2 text-asfalto">{descripcion}</p>
      </header>
      {mensajeDeError && <Aviso tono="error">{mensajeDeError}</Aviso>}
      {children}
    </Tarjeta>
  );
}
