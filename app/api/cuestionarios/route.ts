import { randomUUID } from "crypto";
import { exigirCreador, json } from "@/lib/http";
import { leerColeccion, modificar } from "@/lib/storage";
import { validarCuestionario } from "@/lib/validar";
import type { Cuestionario, Resultado } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Lista los cuestionarios del creador con cuántas personas los han completado y su media. */
export async function GET() {
  const sesion = await exigirCreador();
  if ("error" in sesion) return sesion.error;
  const [todos, resultados] = await Promise.all([
    leerColeccion<Cuestionario>("cuestionarios.json"),
    leerColeccion<Resultado>("resultados.json"),
  ]);
  const mios = todos
    .filter((c) => c.creadorId === sesion.perfil.id)
    .map((c) => {
      const rs = resultados.filter((r) => r.cuestionarioId === c.id);
      const valoradas = rs.filter((r) => r.valoracion);
      const media = valoradas.length
        ? valoradas.reduce((s, r) => s + (r.valoracion?.puntuacion ?? 0), 0) / valoradas.length
        : null;
      return { ...c, completados: rs.length, valoraciones: valoradas.length, media };
    })
    .sort((a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn));
  return json({ cuestionarios: mios });
}

export async function POST(req: Request) {
  const sesion = await exigirCreador();
  if ("error" in sesion) return sesion.error;
  const v = validarCuestionario(await req.json().catch(() => null));
  if (!v.ok) return json({ error: v.error }, 400);
  const ahora = new Date().toISOString();
  const nuevo: Cuestionario = {
    id: randomUUID().slice(0, 8),
    creadorId: sesion.perfil.id,
    ...v.datos,
    creadoEn: ahora,
    actualizadoEn: ahora,
  };
  await modificar<Cuestionario[]>("cuestionarios.json", [], (l) => [...l, nuevo]);
  return json({ cuestionario: nuevo }, 201);
}
