import { ponerSesion, verificarPin } from "@/lib/auth";
import { json } from "@/lib/http";
import { leerColeccion } from "@/lib/storage";
import type { Perfil } from "@/lib/types";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const nombre = typeof b?.nombre === "string" ? b.nombre.trim().toLowerCase() : "";
  const pin = typeof b?.pin === "string" ? b.pin : "";
  const perfil = (await leerColeccion<Perfil>("perfiles.json")).find((p) => p.nombre.toLowerCase() === nombre);
  if (!perfil || !(await verificarPin(pin, perfil.pinHash))) {
    return json({ error: "Nombre o contraseña incorrectos." }, 401);
  }
  const res = json({ ok: true, nombre: perfil.nombre });
  await ponerSesion(res, perfil.id, req);
  return res;
}
