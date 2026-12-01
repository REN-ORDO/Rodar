import BotonDeEnvio from "@/app/components/ui/BotonDeEnvio";

/** Botón de cerrar sesión: va dentro de un <form action={cerrarSesion}> y muestra "cargando" mientras se envía. */
export default function BotonDeCerrarSesion() {
  return <BotonDeEnvio texto="Cerrar sesión" textoEnCurso="Cerrando…" variante="secundario" />;
}
