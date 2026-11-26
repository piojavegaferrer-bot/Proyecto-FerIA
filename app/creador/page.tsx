import { redirect } from "next/navigation";
import { PanelCreador } from "@/components/creador/panel";
import { creadorActual } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Creador() {
  const perfil = await creadorActual();
  if (!perfil) redirect("/acceso");
  return <PanelCreador nombre={perfil.nombre} />;
}
