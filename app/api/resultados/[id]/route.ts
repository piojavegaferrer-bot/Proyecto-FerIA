import { json } from "@/lib/http";
import { modificar, leerColeccion } from "@/lib/storage";
import { validarValoracion } from "@/lib/validar";
import type { Resultado } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Público: el visitante valora su experiencia. Solo se puede valorar una vez por resultado. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const actual = (await leerColeccion<Resultado>("resultados.json")).find((r) => r.id === id);
  if (!actual) return json({ error: "No encontrado." }, 404);
  if (actual.valoracion) return json({ error: "Ya has valorado este cuestionario." }, 409);

  const v = validarValoracion(await req.json().catch(() => null), actual.escala);
  if (!v.ok) return json({ error: v.error }, 400);

  let guardado = false;
  await modificar<Resultado[]>("resultados.json", [], (lista) =>
    lista.map((r) => {
      if (r.id !== id || r.valoracion) return r;
      guardado = true;
      return { ...r, valoracion: v.datos };
    })
  );
  return guardado ? json({ ok: true }, 201) : json({ error: "Ya has valorado este cuestionario." }, 409);
}
