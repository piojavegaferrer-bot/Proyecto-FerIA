"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, Star, Users } from "lucide-react";
import { withBase } from "@/lib/base";
import { Button } from "@/components/ui/button";
import type { Resultado } from "@/lib/types";

type ResumenResultado = Omit<Resultado, "respuestas">;

const csv = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export function ResultadosTab() {
  const [datos, setDatos] = useState<ResumenResultado[] | null>(null);
  const [error, setError] = useState("");
  const [mesa, setMesa] = useState("todas");

  useEffect(() => {
    let vivo = true;
    fetch(withBase("/api/resultados"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => vivo && setDatos(d.resultados))
      .catch(() => vivo && setError("No se pudieron cargar los resultados."));
    return () => {
      vivo = false;
    };
  }, []);

  // Una opción por cuestionario (mesa) que tenga resultados
  const mesas = useMemo(() => {
    const mapa = new Map<string, { id: string; etiqueta: string }>();
    for (const r of datos ?? []) {
      if (!mapa.has(r.cuestionarioId)) {
        mapa.set(r.cuestionarioId, { id: r.cuestionarioId, etiqueta: `${r.mesa ? `Mesa ${r.mesa} · ` : ""}${r.titulo}` });
      }
    }
    return [...mapa.values()].sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, "es", { numeric: true }));
  }, [datos]);

  const filtrados = useMemo(
    () => (datos ?? []).filter((r) => mesa === "todas" || r.cuestionarioId === mesa),
    [datos, mesa]
  );

  // Media normalizada a 10 para poder comparar mesas con escalas distintas
  const media = useMemo(() => {
    const valoradas = filtrados.filter((r) => r.valoracion && r.escala);
    if (!valoradas.length) return null;
    return valoradas.reduce((s, r) => s + ((r.valoracion!.puntuacion / r.escala) * 10), 0) / valoradas.length;
  }, [filtrados]);

  function exportar() {
    const cab = ["Fecha", "Mesa", "Cuestionario", "Aciertos", "Evaluables", "Valoración", "Escala", "Comentario"];
    const filas = filtrados.map((r) =>
      [
        new Date(r.fecha).toLocaleString("es-ES"),
        r.mesa,
        r.titulo,
        r.evaluables ? r.aciertos : "",
        r.evaluables,
        r.valoracion?.puntuacion ?? "",
        r.escala,
        r.valoracion?.comentario ?? "",
      ].map(csv).join(";")
    );
    const blob = new Blob(["\ufeff" + [cab.map(csv).join(";"), ...filas].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `resultados-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (error) return <p role="alert" className="text-red-400">{error}</p>;
  if (!datos) return <div className="flex justify-center py-16"><Loader2 className="size-6 animate-spin text-zinc-400" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-2 text-center">
            <p className="flex items-center justify-center gap-1 text-2xl font-black"><Users className="size-5 text-rose-400" />{filtrados.length}</p>
            <p className="text-xs text-zinc-400">completados</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-4 py-2 text-center">
            <p className="flex items-center justify-center gap-1 text-2xl font-black text-amber-300">
              {media !== null ? <><Star className="size-5 fill-current" />{media.toFixed(1)}</> : "–"}
            </p>
            <p className="text-xs text-zinc-400">media sobre 10</p>
          </div>
        </div>
        <Button onClick={exportar} disabled={!filtrados.length} className="bg-emerald-600 text-white hover:bg-emerald-500">
          <Download className="mr-2 size-4" />Exportar CSV
        </Button>
      </div>

      <div>
        <label htmlFor="filtro-mesa" className="mb-1 block text-sm font-medium text-zinc-300">Filtrar por mesa</label>
        <select
          id="filtro-mesa"
          value={mesa}
          onChange={(e) => setMesa(e.target.value)}
          className="h-11 w-full rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 text-sm text-zinc-100 sm:max-w-md"
        >
          <option value="todas">Todas las mesas ({datos.length})</option>
          {mesas.map((m) => (
            <option key={m.id} value={m.id}>{m.etiqueta}</option>
          ))}
        </select>
      </div>

      {filtrados.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-700 p-8 text-center text-zinc-400">Todavía no hay resultados{mesa !== "todas" ? " para esta mesa" : ""}.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-zinc-900 text-xs uppercase text-zinc-400">
              <tr>
                <th className="p-3">Fecha</th>
                <th className="p-3">Mesa</th>
                <th className="p-3">Nota del test</th>
                <th className="p-3">Valoración</th>
                <th className="p-3">Comentario</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((r) => (
                <tr key={r.id} className="border-t border-zinc-800 align-top">
                  <td className="whitespace-nowrap p-3 text-zinc-400">{new Date(r.fecha).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td className="p-3">
                    <p className="font-semibold text-zinc-100">{r.titulo}</p>
                    {r.mesa && <p className="text-xs text-zinc-500">Mesa {r.mesa}</p>}
                  </td>
                  <td className="whitespace-nowrap p-3 text-zinc-300">
                    {r.evaluables ? `${r.aciertos}/${r.evaluables}` : <span className="text-zinc-600">sin corregir</span>}
                  </td>
                  <td className="whitespace-nowrap p-3">
                    {r.valoracion ? (
                      <span className="font-bold text-amber-300">{r.valoracion.puntuacion}/{r.escala}</span>
                    ) : (
                      <span className="text-zinc-600">{r.escala ? "pendiente" : "—"}</span>
                    )}
                  </td>
                  <td className="max-w-[320px] p-3 text-zinc-300">
                    <span className="break-words">{r.valoracion?.comentario || ""}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
