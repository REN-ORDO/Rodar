"use client";

import Campo from "@/app/components/ui/Campo";
import FormularioEnLinea from "@/app/components/ui/FormularioEnLinea";
import { EXISTENCIAS_MAXIMAS_POR_PRODUCTO } from "@/lib/dominio/administracion";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { cambiarExistencias } from "@/app/admin/inventario/acciones";

type PropiedadesDeFormularioDeExistencias = {
  productoId: string;
  nombreDelProducto: string;
  existenciasActuales: number;
};

/** Edita las existencias de un producto dentro de su fila. */
export default function FormularioDeExistencias({
  productoId,
  nombreDelProducto,
  existenciasActuales,
}: PropiedadesDeFormularioDeExistencias) {
  return (
    <FormularioEnLinea
      accion={cambiarExistencias}
      textoDeEnvio="Guardar"
      textoDeEnvioEnCurso="Guardando…"
      descripcionDelEnvio={`Guardar existencias de ${nombreDelProducto}`}
    >
      <input type="hidden" name={CAMPOS_DEL_ADMIN.PRODUCTO_ID} value={productoId} />
      <div className="w-24">
        {/* La columna ya se llama "Existencias": la etiqueta queda solo para lectores de pantalla. */}
        <Campo
          etiqueta={`Existencias de ${nombreDelProducto}`}
          ocultarEtiqueta
          name={CAMPOS_DEL_ADMIN.EXISTENCIAS}
          type="number"
          inputMode="numeric"
          min={0}
          max={EXISTENCIAS_MAXIMAS_POR_PRODUCTO}
          step={1}
          defaultValue={existenciasActuales}
          required
        />
      </div>
    </FormularioEnLinea>
  );
}
