/**
 * Catálogo de bicicletas de rodar.
 *
 * Cada bici usa una foto real de /public/bicicletas.
 * ⚠️ Precios y especificaciones son de ejemplo (proyecto universitario).
 * Para agregar una bici: poner su foto en /public/bicicletas y sumar una
 * entrada aquí. Más adelante esto puede venir de Supabase.
 */

export type Category = "montana" | "ruta" | "urbana";

export type Bike = {
  id: string;
  name: string;
  /** color de esta unidad */
  colorName: string;
  colorHex: string;
  category: Category;
  /** foto en /public/bicicletas */
  photo: string;
  /** true = la foto ya trae fondo (se recorta para llenar la tarjeta) */
  photoCover?: boolean;
  price: number;
  /** tarifa de alquiler por día; null = solo venta */
  rentPerDay: number | null;
  wheel: string;
  speeds: number;
  weightKg: number;
  tagline: string;
};

export const CATEGORY_LABEL: Record<Category, string> = {
  montana: "Montaña",
  ruta: "Ruta",
  urbana: "Urbana",
};

const URBAN_ONE = {
  name: "Urban One",
  category: "urbana" as const,
  price: 1450000,
  rentPerDay: 35000,
  wheel: "28\"",
  speeds: 10,
  weightKg: 11.2,
  tagline: "La de todos los días: liviana, cómoda y lista para la ciudad.",
};

export const BIKES: Bike[] = [
  {
    id: "trail-x1",
    name: "Trail X1",
    colorName: "Negra y lima",
    colorHex: "#1c1c1c",
    category: "montana",
    photo: "/bicicletas/Rodar_Hero_Transparente.webp",
    photoCover: true,
    price: 1850000,
    rentPerDay: 45000,
    wheel: "29\"",
    speeds: 12,
    weightKg: 13.4,
    tagline: "Suspensión delantera y llantas de taco para trochas y senderos.",
  },
  { id: "urban-one-naranja", colorName: "Naranja", colorHex: "#e8661c", photo: "/bicicletas/naranja.webp", ...URBAN_ONE },
  { id: "urban-one-verde-lima", colorName: "Verde lima", colorHex: "#c8e43a", photo: "/bicicletas/verde-lima.webp", ...URBAN_ONE },
  { id: "urban-one-azul-petroleo", colorName: "Azul petróleo", colorHex: "#1f4e5a", photo: "/bicicletas/azul-petroleo.webp", ...URBAN_ONE },
  { id: "urban-one-negra", colorName: "Negra", colorHex: "#1c1c1c", photo: "/bicicletas/negra.webp", ...URBAN_ONE },
  { id: "urban-one-gris-grafito", colorName: "Gris grafito", colorHex: "#4a4d52", photo: "/bicicletas/gris-grafito.webp", ...URBAN_ONE },
  { id: "urban-one-blanca", colorName: "Blanca", colorHex: "#f2f2ee", photo: "/bicicletas/blanca-rodar.webp", ...URBAN_ONE },
];

export const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
