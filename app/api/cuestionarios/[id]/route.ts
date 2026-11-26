import { exigirCreador, json } from "@/lib/http";
import { leerColeccion, modificar } from "@/lib/storage";
import { validarCuestionario } from "@/lib/validar";
import type { Cuestionario } from "@/lib/types";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

/** Busca un cuestionario que pertenezca al creador con sesión. */
async function delCreador(id: string, creadorId: string) {
  const lista = await leerColeccion<Cuestionario>("cuestionarios.json");
  return lista.find((c) => c.id === id && c.creadorId === creadorId) ?? null;
}

export async function GET(_req: Request, { params }: Params) {
  const sesion = await exigirCreador();
  if ("error" in sesion) return sesion.error;
  const c = await delCreador((await params).id, sesion.perfil.id);
  return c ? json({ cuestionario: c }) : json({ error: "No encontrado." }, 404);
}

export async function PUT(req: Request, { params }: Params) {
  const sesion = await exigirCreador();
  if ("error" in sesion) return sesion.error;
  const id = (await params).id;
  const v = validarCuestionario(await req.json().catch(() => null));
  if (!v.ok) return json({ error: v.error }, 400);

  let actualizado: Cuestionario | null = null;
  await modificar<Cuestionario[]>("cuestionarios.json", [], (lista) =>
    lista.map((c) => {
      if (c.id !== id || c.creadorId !== sesion.perfil.id) return c;
      actualizado = { ...c, ...v.datos, actualizadoEn: new Date().toISOString() };
      return actualizado;
    })
  );
  return actualizado ? json({ cuestionario: actualizado }) : json({ error: "No encontrado." }, 404);
}

export async function DELETE(_req: Request, { params }: Params) {
  const sesion = await exigirCreador();
  if ("error" in sesion) return sesion.error;
  const id = (await params).id;
  let borrado = false;
  await modificar<Cuestionario[]>("cuestionarios.json", [], (lista) => {
    const nueva = lista.filter((c) => !(c.id === id && c.creadorId === sesion.perfil.id));
    borrado = nueva.length !== lista.length;
    return nueva;
  });
  return borrado ? json({ ok: true }) : json({ error: "No encontrado." }, 404);
}
