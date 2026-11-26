import { redirect } from "next/navigation";
import { EditorCuestionario } from "@/components/creador/editor";
import { creadorActual } from "@/lib/auth";
import { leerColeccion } from "@/lib/storage";
import type { Cuestionario } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  const perfil = await creadorActual();
  if (!perfil) redirect("/acceso");
  const id = (await params).id;
  const cuestionario = (await leerColeccion<Cuestionario>("cuestionarios.json")).find(
    (c) => c.id === id && c.creadorId === perfil.id
  );
  if (!cuestionario) redirect("/creador");
  return <EditorCuestionario inicial={cuestionario} />;
}
