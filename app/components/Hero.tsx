import Image from "next/image";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import Contenedor from "@/app/components/ui/Contenedor";
import Sobretitulo from "@/app/components/ui/Sobretitulo";
import { RUTAS } from "@/lib/dominio/rutas";

export default function Hero() {
  return (
    <section aria-labelledby="titulo-portada" className="bg-carbon text-tiza">
      <Contenedor className="grid items-center gap-6 py-portada max-md:grid-cols-1 md:grid-cols-[5fr_6fr]">
        <div>
          <Sobretitulo className="text-lima">Compra · Alquila · Explora</Sobretitulo>
          <h1 id="titulo-portada" className="mt-4 mb-6 text-portada uppercase">
            El camino
            <br />
            es tuyo.
          </h1>
          <p className="max-w-texto-corto text-concreto">
            Encuentra tu próxima bicicleta y sal a descubrir la ciudad.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <BotonEnlace href={RUTAS.catalogo} tamano="grande">
              Comprar <span aria-hidden="true">↗</span>
            </BotonEnlace>
            <BotonEnlace href={RUTAS.alquiler} variante="secundario" tamano="grande">
              Alquilar
            </BotonEnlace>
          </div>
        </div>

        {/*
          Foto de la que sale la bici del parallax (data-parallax="origen").
          El resplandor va en el contenedor y no en la foto: mientras la bici
          vuela la foto se vuelve transparente, pero la luz debe quedarse.
        */}
        <div className="bg-[radial-gradient(ellipse_at_center,var(--color-carbon-claro),transparent_68%)] max-md:mx-auto max-md:max-w-140">
          <Image
            className="h-auto w-full"
            data-parallax="origen"
            src="/bicicletas/Rodar_Hero_Transparente.webp"
            alt="Bicicleta de montaña gris grafito con detalles en verde lima"
            width={1536}
            height={1024}
            sizes="(min-width: 1280px) 650px, (min-width: 821px) 55vw, 100vw"
            loading="eager"
          />
        </div>
      </Contenedor>
    </section>
  );
}
