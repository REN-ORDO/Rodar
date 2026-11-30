"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, User, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/bicicletas", label: "Bicicletas" },
  { href: "/montana", label: "Montaña" },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-carbon text-chalk">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-5 md:px-8 xl:px-0">
        <Link
          href="/"
          className="display text-[28px] font-bold italic tracking-[-0.06em]"
          aria-label="rodar. — inicio"
        >
          rodar.
        </Link>

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8 text-[15px] font-medium">
            {LINKS.map((l) => {
              const current = l.href === pathname;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={current ? "page" : undefined}
                    className={`transition-colors duration-200 hover:text-lime ${current ? "text-lime" : ""}`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <a
            href="#"
            aria-label="Mi cuenta"
            className="grid size-11 place-items-center rounded-lg transition-colors duration-200 hover:text-lime"
          >
            <User size={22} strokeWidth={1.75} />
          </a>
          <a
            href="#"
            aria-label="Bolsa de compras"
            className="grid size-11 place-items-center rounded-lg transition-colors duration-200 hover:text-lime"
          >
            <ShoppingBag size={22} strokeWidth={1.75} />
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-movil"
            aria-label="Menú móvil"
            className="absolute inset-x-0 top-16 origin-top bg-carbon px-5 pb-8 md:hidden"
            initial={{ opacity: 0, transform: "translateY(-8px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            exit={{ opacity: 0, transform: "translateY(-8px)" }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <ul className="flex flex-col gap-2 pt-4">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="display block py-2 text-4xl font-bold"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
