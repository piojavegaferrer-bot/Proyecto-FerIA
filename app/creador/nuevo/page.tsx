import { redirect } from "next/navigation";
import { EditorCuestionario } from "@/components/creador/editor";
import { creadorActual } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Nuevo() {
  if (!(await creadorActual())) redirect("/acceso");
  return <EditorCuestionario />;
}
