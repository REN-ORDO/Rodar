import { SiteHeader } from "@/components/home/SiteHeader";
import { BikeJourney } from "@/components/home/BikeJourney";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { CategoryList } from "@/components/home/CategoryList";

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8 xl:px-0";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* Hero + "Hazla tuya": la bici 3D baja con el scroll */}
        <BikeJourney />

        {/* ── Categorías ───────────────────────────────────── */}
        <section
          id="categorias"
          aria-labelledby="titulo-categorias"
          className="scroll-mt-16 bg-concrete py-24 md:py-32"
        >
          <div className={container}>
            <ScrollReveal className="mb-12 grid gap-6 md:mb-14 md:grid-cols-2 md:items-end">
              <h2
                id="titulo-categorias"
                className="display text-[clamp(44px,6vw,88px)] font-bold"
              >
                Encuentra tu ritmo.
              </h2>
              <p className="max-w-md text-lg leading-relaxed md:justify-self-end">
                Montaña, ruta o ciudad: elige el terreno y te mostramos la
                bicicleta que va contigo.
              </p>
            </ScrollReveal>
            <ScrollReveal lag={0.15}>
              <CategoryList />
            </ScrollReveal>
          </div>
        </section>
      </main>
    </>
  );
}
