import Aviso from "@/app/components/ui/Aviso";
import BotonDeEnvio from "@/app/components/ui/BotonDeEnvio";
import EnlaceDeTexto from "@/app/components/ui/EnlaceDeTexto";
import Tarjeta from "@/app/components/ui/Tarjeta";
import type { CarritoListoParaMostrar } from "@/app/components/carrito/CompuertaDelCarrito";
import { AVISO_DE_COMPRA_SIMULADA } from "@/lib/dominio/copys";
import { RUTAS } from "@/lib/dominio/rutas";
import type { DatosDeLineaDeResumen } from "./LineaDeResumen";
import ListaDeLineasDeResumen from "./ListaDeLineasDeResumen";

/** Las líneas cuyo producto sigue en el catálogo; las retiradas no se pueden mostrar con nombre ni precio. */
function crearLineasDelResumen({ lineas, productosPorSlug }: CarritoListoParaMostrar): DatosDeLineaDeResumen[] {
  return lineas.flatMap<DatosDeLineaDeResumen>((linea) => {
    const producto = productosPorSlug[linea.slug];
    if (!producto) return [];
    return [
      {
        clave: linea.slug,
        nombre: producto.nombre,
        rutaDeImagen: producto.rutaDeImagen,
        cantidad: linea.cantidad,
        precioUnitario: producto.precio,
      },
    ];
  });
}

/**
 * Tarjeta "Tu pedido" del checkout: líneas, total y el botón de confirmar. Si
 * hay problemas en el carrito no deja confirmar y manda a arreglarlos. Va dentro
 * del <form> (el botón de envío lee el estado de ese formulario).
 */
export default function ResumenDeLaCompra({ carrito }: { carrito: CarritoListoParaMostrar }) {
  return (
    <Tarjeta
      como="section"
      relleno="amplio"
      aria-labelledby="titulo-del-resumen"
      className="flex flex-col gap-6"
    >
      <h2 id="titulo-del-resumen" className="text-2xl">
        Tu pedido
      </h2>
      <ListaDeLineasDeResumen
        lineas={crearLineasDelResumen(carrito)}
        total={carrito.total}
        descripcion="Productos de tu pedido"
      />
      <p className="text-sm text-asfalto">{AVISO_DE_COMPRA_SIMULADA}</p>

      {carrito.hayProblemas ? (
        <Aviso tono="aviso">
          Algún producto ya no está disponible o tiene menos unidades de las que pediste.{" "}
          <EnlaceDeTexto href={RUTAS.carrito} destacado>
            Revisa tu carrito
          </EnlaceDeTexto>
          .
        </Aviso>
      ) : (
        <BotonDeEnvio texto="Confirmar compra" textoEnCurso="Confirmando…" anchoCompleto />
      )}
    </Tarjeta>
  );
}
