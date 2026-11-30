import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/home/SiteHeader";
import { Reveal } from "@/components/home/Reveal";
import { Catalog } from "@/components/bikes/Catalog";
import { BIKES } from "@/components/bikes/bikes-data";

export const metadata: Metadata = {
  title: "Bicicletas — rodar.",
  description: "Todas nuestras bicicletas de montaña, ruta y ciudad. Cómpralas o alquílalas.",
};

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8 xl:px-0";

export default function BicicletasPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-chalk pb-32">
        <section aria-labelledby="titulo-bicicletas" className={`${container} pt-20 pb-8 md:pt-24`}>
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <h1 id="titulo-bicicletas" className="display text-[clamp(56px,7vw,112px)] font-bold">
              <Reveal onLoad>Todas nuestras</Reveal>
              <Reveal onLoad delay={0.08}>
                bicicletas.
              </Reveal>
            </h1>
            <Reveal onLoad delay={0.16} className="md:justify-self-end">
              <p className="max-w-sm text-lg leading-relaxed">
                {BIKES.length} bicicletas listas para la montaña y la ciudad.
                Cómprala o alquílala para tu próxima salida.
              </p>
            </Reveal>
          </div>
        </section>

        <section aria-label="Catálogo" className={container}>
          <Suspense fallback={<div className="h-[70vh]" />}>
            <Catalog />
          </Suspense>
        </section>
      </main>
    </>
  );
}
