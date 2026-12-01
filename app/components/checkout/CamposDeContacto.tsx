import Campo from "@/app/components/ui/Campo";
import { CAMPOS_DEL_CHECKOUT } from "@/app/checkout/estadoDeCompra";
import type { ContactoDeEntrega, ErroresDeContacto } from "@/lib/dominio/contactoDeEntrega";

type PropiedadesDeCamposDeContacto = {
  /** Valores con los que arrancan los campos. */
  valores: Partial<ContactoDeEntrega>;
  errores: ErroresDeContacto;
};

/** Los tres datos de contacto del checkout (simulados). Presentacional. */
export default function CamposDeContacto({ valores, errores }: PropiedadesDeCamposDeContacto) {
  return (
    <div className="flex flex-col gap-4">
      <Campo
        etiqueta="Nombre completo"
        name={CAMPOS_DEL_CHECKOUT.nombre}
        defaultValue={valores.nombre ?? ""}
        error={errores.nombre}
        autoComplete="name"
        required
      />
      <Campo
        etiqueta="Teléfono"
        name={CAMPOS_DEL_CHECKOUT.telefono}
        type="tel"
        defaultValue={valores.telefono ?? ""}
        error={errores.telefono}
        ayuda="Para coordinar la entrega. Por ejemplo 300 123 4567."
        autoComplete="tel"
        required
      />
      <Campo
        etiqueta="Dirección de entrega"
        name={CAMPOS_DEL_CHECKOUT.direccion}
        defaultValue={valores.direccion ?? ""}
        error={errores.direccion}
        ayuda="Calle, número y ciudad."
        autoComplete="street-address"
        required
      />
    </div>
  );
}
