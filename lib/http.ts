import { NextResponse } from "next/server";
import { creadorActual } from "./auth";
import type { Perfil } from "./types";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/** Devuelve el creador con sesión o una respuesta 401 que hay que devolver tal cual. */
export async function exigirCreador(): Promise<{ perfil: Perfil } | { error: NextResponse }> {
  const perfil = await creadorActual();
  return perfil ? { perfil } : { error: json({ error: "Inicia sesión como creador." }, 401) };
}
