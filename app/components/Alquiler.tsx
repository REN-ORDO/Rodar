import BotonEnlace from "@/app/components/ui/BotonEnlace";
import Contenedor from "@/app/components/ui/Contenedor";
import Sobretitulo from "@/app/components/ui/Sobretitulo";
import { RUTAS } from "@/lib/dominio/rutas";

export default function Alquiler() {
  return (
    <section aria-labelledby="titulo-alquiler" className="bg-lima text-carbon">
      <Contenedor className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 py-banda">
        <div>
          <Sobretitulo className="text-carbon">Alquiler de bicicletas</Sobretitulo>
          <h2 id="titulo-alquiler" className="mt-2 text-titular">
            ¿Solo por hoy?
          </h2>
        </div>
        <div className="flex max-w-texto-corto flex-col items-start gap-4">
          <p>Elige tu bici y recorre la ciudad a tu ritmo. Alquila por horas o por días.</p>
          <BotonEnlace href={RUTAS.alquiler} variante="secundario">
            Ver bicis para alquilar
          </BotonEnlace>
        </div>
      </Contenedor>
    </section>
  );
}
