import type { Metadata } from "next";
import localFont from "next/font/local";
import ProveedorDelCarrito from "./components/carrito/ProveedorDelCarrito";
import Encabezado from "./components/Encabezado";
import PieDePagina from "./components/PieDePagina";
import "./globals.css";

const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--fuente-cuerpo",
});

const spaceGrotesk = localFont({
  src: "../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--fuente-titulos",
});

export const metadata: Metadata = {
  title: "Rodar · El camino es tuyo",
  description: "Encuentra tu próxima bicicleta para comprar o alquilar.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-control focus:bg-lima focus:px-4 focus:py-2 focus:text-carbon"
        >
          Saltar al contenido
        </a>

        {/* El carrito vive en el navegador: el proveedor comparte sus líneas y su panel con todo el sitio. */}
        <ProveedorDelCarrito>
          <Encabezado />
          <main id="contenido-principal" className="flex-1">
            {children}
          </main>
          <PieDePagina />
        </ProveedorDelCarrito>
      </body>
    </html>
  );
}