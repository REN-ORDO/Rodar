"use client";

import { useState } from "react";
import Campo from "@/app/components/ui/Campo";
import EnlaceDeTexto from "@/app/components/ui/EnlaceDeTexto";
import Formulario from "@/app/components/ui/Formulario";
import type { AccionDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { MINIMO_DE_CARACTERES_DE_CONTRASENA } from "@/lib/dominio/autenticacion";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";

type PropiedadesDeFormularioDeRegistro = {
  accion: AccionDeFormulario;
  /** Ruta a la que volver después de registrarse (el servidor la vuelve a validar). */
  siguiente: string;
  /** Enlace a /login que conserva `siguiente`. */
  rutaDeInicioDeSesion: string;
};

/** Nombre, correo y contraseña. Presentacional: la Server Action llega por props. */
export default function FormularioDeRegistro({
  accion,
  siguiente,
  rutaDeInicioDeSesion,
}: PropiedadesDeFormularioDeRegistro) {
  // Controlados para no perder lo escrito si el servidor devuelve un error.
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");

  return (
    <Formulario
      accion={accion}
      textoDeEnvio="Crear cuenta"
      textoDeEnvioEnCurso="Creando tu cuenta…"
      pie={
        <p className="text-center text-sm">
          ¿Ya tienes cuenta?{" "}
          <EnlaceDeTexto href={rutaDeInicioDeSesion} destacado>
            Inicia sesión
          </EnlaceDeTexto>
        </p>
      }
    >
      {(estado) => (
        <>
          <input type="hidden" name={CAMPOS_DE_AUTENTICACION.SIGUIENTE} value={siguiente} />
          <Campo
            etiqueta="Nombre completo"
            name={CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO}
            autoComplete="name"
            required
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            error={estado.errores?.[CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO]}
          />
          <Campo
            etiqueta="Correo"
            name={CAMPOS_DE_AUTENTICACION.CORREO}
            type="email"
            autoComplete="email"
            required
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            error={estado.errores?.[CAMPOS_DE_AUTENTICACION.CORREO]}
          />
          <Campo
            etiqueta="Contraseña"
            name={CAMPOS_DE_AUTENTICACION.CONTRASENA}
            type="password"
            autoComplete="new-password"
            required
            minLength={MINIMO_DE_CARACTERES_DE_CONTRASENA}
            ayuda={`Mínimo ${MINIMO_DE_CARACTERES_DE_CONTRASENA} caracteres.`}
            error={estado.errores?.[CAMPOS_DE_AUTENTICACION.CONTRASENA]}
          />
        </>
      )}
    </Formulario>
  );
}
