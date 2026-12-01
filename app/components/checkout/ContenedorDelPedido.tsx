import { notFound } from "next/navigation";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { buscarPedidoDelClientePorId } from "@/lib/datos/pedidos";
import { exigirUsuario } from "@/lib/datos/sesion";
import { RUTAS, rutaDePedido } from "@/lib/dominio/rutas";
import ConfirmacionDePedido from "./ConfirmacionDePedido";

type PropiedadesDeContenedorDelPedido = {
  /** La promesa de params que entrega la página; se espera aquí, dentro de <Suspense>. */
  parametros: Promise<{ id: string }>;
};

/**
 * Contenedor de /pedidos/[id]: exige sesión y busca el pedido. La base solo
 * devuelve pedidos del cliente con sesión (RLS), así que el de otra persona
 * llega como "no existe" y se responde 404 sin revelar que existe.
 */
export default async function ContenedorDelPedido({ parametros }: PropiedadesDeContenedorDelPedido) {
  const { id } = await parametros;
  await exigirUsuario(rutaDePedido(id));

  const carga = await cargarOMostrarError(() => buscarPedidoDelClientePorId(id), {
    titulo: "No pudimos cargar tu pedido",
    descripcion:
      "Hubo un problema al conectar con la tienda. Tu compra no se pierde: recarga la página en unos minutos.",
    acciones: (
      <BotonEnlace href={RUTAS.cuenta} variante="secundario">
        Ir a mi cuenta
      </BotonEnlace>
    ),
  });
  if (!carga.ok) return carga.vistaDeError;

  const pedido = carga.valor;
  if (!pedido) notFound();
  return <ConfirmacionDePedido pedido={pedido} />;
}
