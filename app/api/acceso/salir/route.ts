import { cerrarSesion } from "@/lib/auth";
import { json } from "@/lib/http";

export async function POST() {
  const res = json({ ok: true });
  cerrarSesion(res);
  return res;
}
