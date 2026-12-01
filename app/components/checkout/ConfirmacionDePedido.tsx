import { CircleCheck } from "lucide-react";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import EtiquetaDeEstadoDePedido from "@/app/components/ui/EtiquetaDeEstadoDePedido";
import Tarjeta from "@/app/components/ui/Tarjeta";
import { AVISO_DE_COMPRA_SIMULADA_REALIZADA } from "@/lib/dominio/copys";
import { formatearFechaYHora } from "@/lib/dominio/formato";
import { identificadorCorto } from "@/lib/dominio/identificadores";
import type { PedidoDetallado } from "@/lib/dominio/pedidoDetallado";
import { RUTAS } from "@/lib/dominio/rutas";
import ListaDeLineasDeResumen from "./ListaDeLineasDeResumen";

const NOMBRE_DE_PRODUCTO_RETIRADO = "Producto que ya no está en el catálogo";

type PropiedadesDeConfirmacionDePedido = {
  pedido: PedidoDetallado;
};

/** Pantalla del pedido: número, estado, fecha, líneas y total. Presentacional. */
export default function ConfirmacionDePedido({ pedido }: PropiedadesDeConfirmacionDePedido) {
  const lineas = pedido.lineas.map((linea) => ({
    clave: linea.id,
    nombre: linea.producto?.nombre ?? NOMBRE_DE_PRODUCTO_RETIRADO,
    rutaDeImagen: linea.producto?.rutaDeImagen ?? null,
    cantidad: linea.cantidad,
    precioUnitario: linea.precioUnitario,
  }));

  return (
    <div className="grid items-start gap-8 lg:grid-cols-3">
      <section
        aria-labelledby="titulo-del-pedido"
        className="flex flex-col gap-4 rounded-tarjeta border border-exito bg-exito-suave p-6 text-exito lg:col-span-1"
      >
        <CircleCheck aria-hidden="true" className="size-12" />
        <h2 id="titulo-del-pedido" className="text-3xl">
          ¡Pedido confirmado!
        </h2>
        <dl className="flex flex-col gap-3 text-carbon">
          <div>
            <dt className="text-sm text-asfalto">Número de pedido</dt>
            <dd className="font-titulos text-2xl font-bold">{identificadorCorto(pedido.id)}</dd>
          </div>
          <div>
            <dt className="text-sm text-asfalto">Fecha</dt>
            <dd>{formatearFechaYHora(pedido.creadoEn)}</dd>
          </div>
          <div>
            <dt className="mb-1 text-sm text-asfalto">Estado</dt>
            <dd>
              <EtiquetaDeEstadoDePedido estado={pedido.estado} />
            </dd>
          </div>
        </dl>
        <p className="text-sm text-carbon">{AVISO_DE_COMPRA_SIMULADA_REALIZADA}</p>
      </section>

      <Tarjeta
        como="section"
        relleno="amplio"
        aria-labelledby="titulo-de-productos"
        className="flex flex-col gap-6 lg:col-span-2"
      >
        <h2 id="titulo-de-productos" className="text-2xl">
          Lo que compraste
        </h2>
        <ListaDeLineasDeResumen lineas={lineas} total={pedido.total} descripcion="Productos del pedido" />
        <div className="flex flex-wrap gap-3">
          <BotonEnlace href={RUTAS.catalogo}>Seguir comprando</BotonEnlace>
          <BotonEnlace href={RUTAS.cuenta} variante="secundario">
            Ir a mi cuenta
          </BotonEnlace>
        </div>
      </Tarjeta>
    </div>
  );
}
