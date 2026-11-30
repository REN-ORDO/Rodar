import type { Metadata } from "next";
import { SiteHeader } from "@/components/home/SiteHeader";
import { MountainExperience } from "@/components/montana/MountainExperience";

export const metadata: Metadata = {
  title: "Montaña — rodar.",
  description:
    "Bicicletas de montaña para subir con fuerza y bajar con control. Cómpralas o alquílalas para tu próxima ruta.",
};

export default function MontanaPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <MountainExperience />
      </main>
    </>
  );
}
