"use client";

import FormularioEnLinea from "@/app/components/ui/FormularioEnLinea";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { cambiarPublicacion } from "@/app/admin/inventario/acciones";

type PropiedadesDeControlDePublicacion = {
  productoId: string;
  nombreDelProducto: string;
  estaPublicado: boolean;
};

/** Muestra si el producto está en el catálogo y ofrece el cambio contrario. */
export default function ControlDePublicacion({
  productoId,
  nombreDelProducto,
  estaPublicado,
}: PropiedadesDeControlDePublicacion) {
  const textoDelCambio = estaPublicado ? "Ocultar" : "Publicar";

  return (
    <FormularioEnLinea
      accion={cambiarPublicacion}
      textoDeEnvio={textoDelCambio}
      textoDeEnvioEnCurso="Guardando…"
      descripcionDelEnvio={`${textoDelCambio} ${nombreDelProducto} en el catálogo`}
    >
      <input type="hidden" name={CAMPOS_DEL_ADMIN.PRODUCTO_ID} value={productoId} />
      <input type="hidden" name={CAMPOS_DEL_ADMIN.PUBLICAR} value={String(!estaPublicado)} />
    </FormularioEnLinea>
  );
}
