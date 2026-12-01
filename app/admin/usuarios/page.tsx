import type { Metadata } from "next";
import { Suspense } from "react";
import ContenedorDeUsuarios from "@/app/components/admin/ContenedorDeUsuarios";
import EsqueletoDeListado from "@/app/components/admin/EsqueletoDeListado";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";

export const metadata: Metadata = { title: "Usuarios · Administración · Rodar" };

export default function UsuariosDeAdmin() {
  return (
    <ContenedorDePagina
      ancho="amplio"
      sobretitulo="Administración"
      titulo="Usuarios"
      descripcion="Mira quién tiene cuenta y da o quita el rol de administrador a otras personas."
    >
      <Suspense fallback={<EsqueletoDeListado etiqueta="Cargando los usuarios…" />}>
        <ContenedorDeUsuarios />
      </Suspense>
    </ContenedorDePagina>
  );
}
