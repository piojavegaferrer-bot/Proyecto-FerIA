import { randomUUID } from "crypto";
import type { Escala, Opcion, Pregunta } from "./types";

type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };
const fallo = (error: string) => ({ ok: false as const, error });

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export interface DatosCuestionario {
  titulo: string;
  descripcion: string;
  mesa: string;
  escala: Escala;
  preguntas: Pregunta[];
}

export function validarCuestionario(b: unknown): Resultado<DatosCuestionario> {
  if (!b || typeof b !== "object") return fallo("Datos no válidos.");
  const d = b as Record<string, unknown>;

  const titulo = texto(d.titulo, 80);
  if (!titulo) return fallo("Ponle un título al cuestionario.");
  const escalaNum = Number(d.escala);
  if (![0, 10, 20].includes(escalaNum)) return fallo("Elige la escala de valoración.");
  if (!Array.isArray(d.preguntas) || d.preguntas.length === 0) return fallo("Añade al menos una pregunta.");
  if (d.preguntas.length > 60) return fallo("Como máximo 60 preguntas.");

  const preguntas: Pregunta[] = [];
  for (const [i, raw] of d.preguntas.entries()) {
    const p = (raw ?? {}) as Record<string, unknown>;
    const n = i + 1;
    const enunciado = texto(p.texto, 300);
    if (!enunciado) return fallo(`Pregunta ${n}: escribe el enunciado.`);

    const rawOpciones = Array.isArray(p.opciones) ? p.opciones : [];
    if (rawOpciones.length < 3) return fallo(`Pregunta ${n}: necesita al menos 3 respuestas.`);
    if (rawOpciones.length > 6) return fallo(`Pregunta ${n}: como máximo 6 respuestas.`);
    const opciones: Opcion[] = rawOpciones.map((o) => ({
      id: randomUUID(),
      texto: texto((o as Record<string, unknown>)?.texto, 200),
    }));
    if (opciones.some((o) => !o.texto)) return fallo(`Pregunta ${n}: rellena todas las respuestas o bórralas.`);

    let correcta: number | null = null;
    if (p.correcta !== null && p.correcta !== undefined) {
      const c = Number(p.correcta);
      if (!Number.isInteger(c) || c < 0 || c >= opciones.length) return fallo(`Pregunta ${n}: la respuesta correcta no es válida.`);
      correcta = c;
    }

    preguntas.push({
      id: typeof p.id === "string" && p.id.length > 0 && p.id.length <= 40 ? p.id : randomUUID(),
      texto: enunciado,
      opciones,
      correcta,
    });
  }

  return {
    ok: true,
    datos: {
      titulo,
      descripcion: texto(d.descripcion, 300),
      mesa: texto(d.mesa, 30),
      escala: escalaNum as Escala,
      preguntas,
    },
  };
}

export function validarRespuestas(
  b: unknown,
  preguntas: Pregunta[]
): Resultado<{ preguntaId: string; elegida: number }[]> {
  const lista = (b as { respuestas?: unknown })?.respuestas;
  if (!Array.isArray(lista)) return fallo("Faltan las respuestas.");
  const porId = new Map<string, number>();
  for (const r of lista) {
    const x = r as { preguntaId?: unknown; elegida?: unknown };
    if (typeof x.preguntaId === "string") porId.set(x.preguntaId, Number(x.elegida));
  }
  const datos: { preguntaId: string; elegida: number }[] = [];
  for (const p of preguntas) {
    const e = porId.get(p.id);
    if (e === undefined || !Number.isInteger(e) || e < 0 || e >= p.opciones.length) {
      return fallo("Responde todas las preguntas antes de enviar.");
    }
    datos.push({ preguntaId: p.id, elegida: e });
  }
  return { ok: true, datos };
}

export function validarValoracion(b: unknown, escala: Escala): Resultado<{ puntuacion: number; comentario: string }> {
  if (escala === 0) return fallo("Este cuestionario no admite valoración.");
  const d = (b ?? {}) as Record<string, unknown>;
  const puntuacion = Number(d.puntuacion);
  if (!Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > escala) {
    return fallo(`La puntuación debe estar entre 1 y ${escala}.`);
  }
  return { ok: true, datos: { puntuacion, comentario: texto(d.comentario, 600) } };
}
