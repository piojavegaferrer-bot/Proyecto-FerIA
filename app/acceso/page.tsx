import { redirect } from "next/navigation";
import { AccesoForm } from "@/components/creador/acceso-form";
import { creadorActual } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Acceso() {
  if (await creadorActual()) redirect("/creador");
  return <AccesoForm />;
}
