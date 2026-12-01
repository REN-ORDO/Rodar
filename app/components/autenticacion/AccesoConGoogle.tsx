"use client";

import { useActionState } from "react";
import Aviso from "@/app/components/ui/Aviso";
import { ESTADO_INICIAL_DE_FORMULARIO, type AccionDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import BotonDeGoogle from "./BotonDeGoogle";

type PropiedadesDeAccesoConGoogle = {
  /** Server Action que lleva a Google. Llega por props para que este componente siga presentacional. */
  accion: AccionDeFormulario;
  /** Ruta a la que volver después de entrar (el servidor la vuelve a validar). */
  siguiente: string;
};

/** "Continuar con Google" y el separador que lo distingue del formulario de correo. Lo usan /login y /registro. */
export default function AccesoConGoogle({ accion, siguiente }: PropiedadesDeAccesoConGoogle) {
  const [estado, ejecutarAccion] = useActionState(accion, ESTADO_INICIAL_DE_FORMULARIO);

  return (
    <div className="flex flex-col gap-4">
      <form action={ejecutarAccion} className="flex flex-col gap-3">
        {estado.resultado === "error" && estado.mensaje && <Aviso tono="error">{estado.mensaje}</Aviso>}
        <input type="hidden" name={CAMPOS_DE_AUTENTICACION.SIGUIENTE} value={siguiente} />
        <BotonDeGoogle />
      </form>

      <div className="flex items-center gap-3 text-sm text-asfalto">
        <span aria-hidden="true" className="h-px flex-1 bg-concreto" />
        o con tu correo
        <span aria-hidden="true" className="h-px flex-1 bg-concreto" />
      </div>
    </div>
  );
}
