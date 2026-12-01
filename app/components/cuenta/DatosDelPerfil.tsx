import ListaDeDatos from "@/app/components/ui/ListaDeDatos";
import Tarjeta from "@/app/components/ui/Tarjeta";
import type { AccionDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import FormularioDeNombre from "./FormularioDeNombre";

type PropiedadesDeDatosDelPerfil = {
  nombre: string;
  correo: string | null;
  accionDeActualizarNombre: AccionDeFormulario;
};

const TEXTO_SIN_NOMBRE = "Sin nombre todavía";
const TEXTO_SIN_CORREO = "Sin correo";

/** Datos de la persona y el formulario para cambiar su nombre. Presentacional. */
export default function DatosDelPerfil({ nombre, correo, accionDeActualizarNombre }: PropiedadesDeDatosDelPerfil) {
  return (
    <Tarjeta relleno="amplio" className="grid gap-8 md:grid-cols-2">
      <ListaDeDatos
        datos={[
          { titulo: "Nombre", valor: nombre || TEXTO_SIN_NOMBRE },
          { titulo: "Correo", valor: correo ?? TEXTO_SIN_CORREO },
        ]}
      />
      <FormularioDeNombre accion={accionDeActualizarNombre} nombreActual={nombre} />
    </Tarjeta>
  );
}
