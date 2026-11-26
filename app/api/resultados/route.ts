import { exigirCreador, json } from "@/lib/http";
import { leerColeccion } from "@/lib/storage";
import type { Resultado } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Todos los resultados de todas las mesas, para que cualquier creador pueda filtrarlos por mesa. */
export async function GET() {
  const sesion = await exigirCreador();
  if ("error" in sesion) return sesion.error;
  const lista = await leerColeccion<Resultado>("resultados.json");
  // No se devuelven las respuestas detalladas: solo lo necesario para el panel.
  const resumen = lista
    .map((r) => {
      const copia: Partial<Resultado> = { ...r };
      delete copia.respuestas;
      return copia;
    })
    .sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
  return json({ resultados: resumen });
}
