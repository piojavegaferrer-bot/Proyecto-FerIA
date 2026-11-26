import { creadorActual } from "@/lib/auth";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const perfil = await creadorActual();
  return json({ perfil: perfil ? { id: perfil.id, nombre: perfil.nombre } : null });
}
