import { randomUUID } from "crypto";
import { hashPin, ponerSesion } from "@/lib/auth";
import { json } from "@/lib/http";
import { modificar } from "@/lib/storage";
import type { Perfil } from "@/lib/types";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const nombre = typeof b?.nombre === "string" ? b.nombre.trim().slice(0, 40) : "";
  const pin = typeof b?.pin === "string" ? b.pin : "";
  if (nombre.length < 2) return json({ error: "El nombre del perfil necesita al menos 2 caracteres." }, 400);
  if (pin.length < 4 || pin.length > 50) return json({ error: "La contraseña debe tener entre 4 y 50 caracteres." }, 400);

  const pinHash = await hashPin(pin);
  let duplicado = false;
  let creado: Perfil | null = null;
  await modificar<Perfil[]>("perfiles.json", [], (lista) => {
    if (lista.some((p) => p.nombre.toLowerCase() === nombre.toLowerCase())) {
      duplicado = true;
      return lista;
    }
    creado = { id: randomUUID(), nombre, pinHash, creadoEn: new Date().toISOString() };
    return [...lista, creado];
  });
  const perfil = creado as Perfil | null;
  if (duplicado || !perfil) return json({ error: "Ya existe un perfil con ese nombre. Entra con él o elige otro." }, 409);

  const res = json({ ok: true, nombre });
  await ponerSesion(res, perfil.id, req);
  return res;
}
