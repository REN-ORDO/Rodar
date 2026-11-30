"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BikeShot, ShotProvider, type ShotSpec } from "@/components/bikes/BikeShots";

const CATEGORIES = [
  {
    id: "montana",
    name: "Montaña",
    text: "Suspensión, llantas anchas y tracción para trochas y senderos.",
    shot: { key: "cat-montana", variant: "mtb", color: "#e8661c" },
    alt: "Bicicleta de montaña naranja con suspensión",
    href: "/montana",
    cta: "Explorar montaña",
  },
  {
    id: "ruta",
    name: "Ruta",
    text: "Livianas y rápidas para sumar kilómetros sobre el asfalto.",
    shot: { key: "cat-ruta", variant: "road", color: "#f2f2ee" },
    alt: "Bicicleta de ruta blanca con manubrio de curva",
    href: "/bicicletas?categoria=ruta",
    cta: "Ver bicicletas de ruta",
  },
  {
    id: "urbana",
    name: "Urbana",
    text: "Cómodas y prácticas para moverte por la ciudad todos los días.",
    shot: { key: "cat-urbana", variant: "urban", color: "#c8e43a" },
    alt: "Bicicleta urbana verde lima",
    href: "/bicicletas?categoria=urbana",
    cta: "Ver bicicletas urbanas",
  },
] satisfies { id: string; name: string; text: string; shot: ShotSpec; alt: string; href: string; cta: string }[];

const SPECS = CATEGORIES.map((c) => c.shot);

const EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

/**
 * Tres paneles lado a lado; el activo (mouse, foco o clic) se expande
 * y muestra su descripción y enlace. Los demás quedan como franjas.
 */
export function CategoryList() {
  // null = ninguno activo: los tres paneles del mismo tamaño
  const [active, setActive] = useState<number | null>(null);

  // las imágenes se generan solo cuando la sección se acerca a la pantalla
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ShotProvider specs={SPECS} enabled={near}>
    <div ref={box} className="flex h-[min(620px,70vh)] gap-3" onMouseLeave={() => setActive(null)}>
      {CATEGORIES.map((c, i) => {
        const on = i === active;
        const resting = active === null;
        return (
          <div
            key={c.id}
            onMouseEnter={() => setActive(i)}
            onFocusCapture={() => setActive(i)}
            onBlurCapture={() => setActive(null)}
            onClick={() => setActive(i)}
            className="relative min-w-0 overflow-hidden rounded-lg bg-[#0c0c0c] text-chalk"
            style={{ flexGrow: on ? 2.6 : 1, flexBasis: 0, transition: `flex-grow 800ms ${EASE}` }}
          >
            {/* foto */}
            <div
              className="absolute inset-0 transition-[filter,transform] duration-700 ease-out"
              style={{
                filter: on || resting ? "brightness(1)" : "brightness(0.45) saturate(0.7)",
                transform: on || resting ? "scale(1)" : "scale(1.06)",
              }}
            >
              <BikeShot
                shotKey={c.shot.key}
                alt={c.alt}
                className="absolute inset-0 h-full w-full object-contain px-[5%] pt-[4%] pb-[24%]"
              />
            </div>

            {/* velo neutro bajo el texto */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-3/5"
              style={{ background: "linear-gradient(0deg, rgba(12,12,12,0.92) 0%, rgba(12,12,12,0.6) 45%, rgba(12,12,12,0) 100%)" }}
            />

            {/* texto */}
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
              <h3 className="display text-[clamp(36px,3.6vw,60px)] leading-none font-bold">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setActive(i)}
                  className="text-left"
                >
                  {c.name}
                </button>
              </h3>
              <div
                className="grid transition-[grid-template-rows,opacity] duration-500 ease-out"
                style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}
              >
                <div className="overflow-hidden">
                  <p className="mt-3 max-w-sm text-[17px] leading-relaxed text-chalk/85">{c.text}</p>
                  <Link
                    href={c.href}
                    tabIndex={on ? 0 : -1}
                    className="btn mt-5 inline-flex items-center gap-2 rounded-lg bg-lime px-5 py-3 text-[15px] font-semibold text-carbon"
                  >
                    {c.cta}
                    <ArrowUpRight size={18} className="arrow" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
    </ShotProvider>
  );
}
