"use client";

import { useState } from "react";
import Campo from "@/app/components/ui/Campo";
import Formulario from "@/app/components/ui/Formulario";
import type { AccionDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";

type PropiedadesDeFormularioDeNombre = {
  accion: AccionDeFormulario;
  nombreActual: string;
};

/** Edita el nombre del perfil. Presentacional: la Server Action llega por props. */
export default function FormularioDeNombre({ accion, nombreActual }: PropiedadesDeFormularioDeNombre) {
  // Controlado para que el campo no se vacíe cuando termina la acción del formulario.
  const [nombre, setNombre] = useState(nombreActual);

  return (
    <Formulario accion={accion} textoDeEnvio="Guardar nombre" textoDeEnvioEnCurso="Guardando…">
      {(estado) => (
        <Campo
          etiqueta="Nombre completo"
          name={CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO}
          autoComplete="name"
          required
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
          error={estado.errores?.[CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO]}
        />
      )}
    </Formulario>
  );
}
