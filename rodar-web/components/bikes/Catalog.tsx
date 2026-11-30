"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { BIKES, CATEGORY_LABEL, formatCOP, type Bike, type Category } from "./bikes-data";
import Image from "next/image";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const FILTERS: (Category | "todas")[] = ["todas", "montana", "ruta", "urbana"];
type Sort = "destacadas" | "precio-asc" | "precio-desc";

function BikeCard({ bike, index }: { bike: Bike; index: number }) {
  const reduce = useReducedMotion();
  const glow = bike.colorHex === "#1c1c1c" ? "#d4fa38" : bike.colorHex;
  return (
    <motion.article
      layout={!reduce}
      // aparece cuando entra en pantalla (no todas a la vez)
      initial={{ opacity: 0, transform: "translateY(24px)" }}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      exit={{ opacity: 0, transform: "scale(0.96)" }}
      transition={{ duration: 0.45, ease: EASE_OUT, delay: reduce ? 0 : (index % 3) * 0.07 }}
      className="group flex flex-col"
      aria-labelledby={`bici-${bike.id}`}
    >
      {/* foto con ambiente del color de la bici */}
      <div className="zoom-on-hover relative aspect-[5/3] overflow-hidden rounded-lg bg-[#0c0c0c]">
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 h-2/3 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[60px] transition-opacity duration-500 group-hover:opacity-45"
          style={{ backgroundColor: glow }}
        />
        {/* next/image carga en diferido: solo cuando la tarjeta se acerca */}
        <Image
          src={bike.photo}
          alt={`${bike.name} color ${bike.colorName.toLowerCase()}`}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
          className={bike.photoCover ? "object-cover" : "object-contain p-5"}
        />
        <span className="absolute top-4 left-4 rounded-md bg-white/10 px-2.5 py-1 text-[13px] font-medium text-chalk">
          {CATEGORY_LABEL[bike.category]}
        </span>
      </div>

      {/* ficha */}
      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 id={`bici-${bike.id}`} className="display text-[28px] leading-tight font-bold">
            {bike.name}
          </h3>
          <p className="text-lg font-semibold whitespace-nowrap tabular-nums">{formatCOP(bike.price)}</p>
        </div>
        <p className="mt-1 text-[15px] text-asphalt">
          Rin {bike.wheel} · {bike.speeds} vel. · {bike.weightKg.toLocaleString("es-CO")} kg
        </p>
        <p className="mt-3 text-[16px] leading-relaxed">{bike.tagline}</p>

        <p className="mt-4 flex items-center gap-2 text-[15px] font-medium">
          <span
            aria-hidden="true"
            className="size-5 rounded-full ring-1 ring-carbon/15"
            style={{ backgroundColor: bike.colorHex }}
          />
          {bike.colorName}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          <a
            href="#"
            className="btn inline-flex items-center gap-2 rounded-lg bg-carbon px-5 py-3 text-[15px] font-semibold text-chalk"
          >
            Agregar a la bolsa
            <ArrowUpRight size={18} className="arrow" />
          </a>
          {bike.rentPerDay ? (
            <a
              href="#"
              className="btn inline-flex items-center gap-1 rounded-lg bg-lime px-5 py-3 text-[15px] font-semibold text-carbon"
            >
              Alquilar · {formatCOP(bike.rentPerDay)}/día
            </a>
          ) : (
            <span className="px-2 text-[15px] text-asphalt">Solo venta</span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function Catalog() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();

  const raw = params.get("categoria");
  const filter: Category | "todas" = raw === "montana" || raw === "ruta" || raw === "urbana" ? raw : "todas";
  const [sort, setSort] = useState<Sort>("destacadas");
  const [rentOnly, setRentOnly] = useState(false);

  const setFilter = (f: Category | "todas") => {
    const q = f === "todas" ? "" : `?categoria=${f}`;
    router.replace(`${pathname}${q}`, { scroll: false });
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { todas: BIKES.length };
    BIKES.forEach((b) => (c[b.category] = (c[b.category] ?? 0) + 1));
    return c;
  }, []);

  const list = useMemo(() => {
    let l = BIKES.filter((b) => (filter === "todas" || b.category === filter) && (!rentOnly || b.rentPerDay));
    if (sort === "precio-asc") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "precio-desc") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [filter, sort, rentOnly]);

  return (
    <>
      {/* barra de filtros */}
      <div className="sticky top-16 z-20 -mx-5 mb-10 bg-chalk/95 px-5 py-4 md:-mx-8 md:px-8 xl:mx-0 xl:px-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <LayoutGroup>
            <div role="radiogroup" aria-label="Tipo de bicicleta" className="flex gap-1 rounded-lg bg-concrete p-1">
              {FILTERS.map((f) => {
                const on = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setFilter(f)}
                    className={`relative rounded-md px-4 py-2.5 text-[15px] font-semibold transition-colors duration-200 ${
                      on ? "text-chalk" : "text-carbon hover:bg-white/60"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="filtro-activo"
                        className="absolute inset-0 rounded-md bg-carbon"
                        transition={{ duration: reduce ? 0 : 0.35, ease: EASE_OUT }}
                      />
                    )}
                    <span className="relative">
                      {f === "todas" ? "Todas" : CATEGORY_LABEL[f]}{" "}
                      <span className={on ? "text-chalk/60" : "text-asphalt"}>{counts[f] ?? 0}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-concrete">
              <input
                type="checkbox"
                checked={rentOnly}
                onChange={(e) => setRentOnly(e.target.checked)}
                className="size-4 accent-carbon"
              />
              Disponibles para alquiler
            </label>
            <label className="sr-only" htmlFor="orden">
              Ordenar
            </label>
            <select
              id="orden"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-lg bg-concrete px-4 py-2.5 text-[15px] font-semibold"
            >
              <option value="destacadas">Destacadas</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
            </select>
          </div>
        </div>
      </div>

      {/* resultados */}
      <p aria-live="polite" className="sr-only">
        {list.length} bicicletas
      </p>
      {list.length === 0 ? (
        <div className="rounded-lg bg-concrete px-8 py-16 text-center">
          {filter !== "todas" && !counts[filter] ? (
            <>
              <p className="display text-3xl font-bold">
                Todavía no tenemos bicis de {CATEGORY_LABEL[filter].toLowerCase()}.
              </p>
              <p className="mt-3 text-lg">Muy pronto llegarán. Mientras tanto, mira las que ya tenemos.</p>
            </>
          ) : (
            <>
              <p className="display text-3xl font-bold">Ninguna bici coincide.</p>
              <p className="mt-3 text-lg">Prueba con otro tipo o quita el filtro de alquiler.</p>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setRentOnly(false);
              setFilter("todas");
            }}
            className="btn mt-6 rounded-lg bg-carbon px-5 py-3 text-[15px] font-semibold text-chalk"
          >
            Ver todas
          </button>
        </div>
      ) : (
        <motion.div layout={!reduce} className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={true}>
            {list.map((b, i) => (
              <BikeCard key={b.id} bike={b} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </>
  );
}
