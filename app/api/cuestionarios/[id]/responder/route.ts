import { randomUUID } from "crypto";
import { json } from "@/lib/http";
import { leerColeccion, modificar } from "@/lib/storage";
import { validarRespuestas } from "@/lib/validar";
import type { Cuestionario, Resultado, RespuestaDada } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Público: el visitante envía sus respuestas; la nota se calcula aquí, no en el navegador. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const cuestionario = (await leerColeccion<Cuestionario>("cuestionarios.json")).find((c) => c.id === id);
  if (!cuestionario) return json({ error: "Este cuestionario ya no existe." }, 404);

  const v = validarRespuestas(await req.json().catch(() => null), cuestionario.preguntas);
  if (!v.ok) return json({ error: v.error }, 400);

  const respuestas: RespuestaDada[] = cuestionario.preguntas.map((p) => {
    const elegida = v.datos.find((r) => r.preguntaId === p.id)!.elegida;
    const correcta = p.correcta;
    return { preguntaId: p.id, elegida, correcta, acierto: correcta === null ? null : elegida === correcta };
  });
  const evaluables = respuestas.filter((r) => r.correcta !== null).length;
  const aciertos = respuestas.filter((r) => r.acierto === true).length;

  const resultado: Resultado = {
    id: randomUUID(),
    cuestionarioId: cuestionario.id,
    creadorId: cuestionario.creadorId,
    titulo: cuestionario.titulo,
    mesa: cuestionario.mesa,
    escala: cuestionario.escala,
    fecha: new Date().toISOString(),
    aciertos,
    evaluables,
    total: respuestas.length,
    respuestas,
    valoracion: null,
  };
  await modificar<Resultado[]>("resultados.json", [], (l) => [...l, resultado]);

  return json({
    resultadoId: resultado.id,
    aciertos,
    evaluables,
    total: resultado.total,
    escala: resultado.escala,
    respuestas,
  }, 201);
}
