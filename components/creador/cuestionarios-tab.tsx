"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Pencil, QrCode, Star, Trash2, Users } from "lucide-react";
import { withBase, BASE_PATH } from "@/lib/base";
import { ETIQUETA_ESCALA } from "@/lib/escala";
import { Button } from "@/components/ui/button";
import { QrTarjeta } from "./qr-tarjeta";
import type { Cuestionario } from "@/lib/types";

type ConEstadisticas = Cuestionario & { completados: number; valoraciones: number; media: number | null };

export function CuestionariosTab() {
  const [lista, setLista] = useState<ConEstadisticas[] | null>(null);
  const [error, setError] = useState("");
  const [qrAbierto, setQrAbierto] = useState<string | null>(null);
  const origenDetectado = useSyncExternalStore(
    () => () => undefined,
    () => window.location.origin + BASE_PATH,
    () => ""
  );
  // URL pública que llevarán los QR. Por defecto la del navegador; editable para usar un túnel o el dominio real.
  const [baseManual, setBaseManual] = useState<string | null>(null);
  const origen = (baseManual ?? origenDetectado).trim().replace(/\/+$/, "");
  const esLocal = origen === "" || /^(file:|https?:\/\/(localhost|127\.0\.0\.1|\[::1\]))/i.test(origen);
  const esHttp = /^http:\/\//i.test(origen) && !esLocal;
  const baseValida = /^https?:\/\/[^\s]+$/i.test(origen);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vivo = true;
    fetch(withBase("/api/cuestionarios"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => vivo && setLista(d.cuestionarios))
      .catch(() => vivo && setError("No se pudieron cargar tus cuestionarios."));
    return () => {
      vivo = false;
    };
  }, [recarga]);

  async function borrar(c: Cuestionario) {
    if (!confirm(`¿Borrar «${c.titulo}»? Su QR dejará de funcionar. Los resultados ya guardados se conservan en la pestaña de resultados.`)) return;
    await fetch(withBase(`/api/cuestionarios/${c.id}`), { method: "DELETE" });
    setRecarga((n) => n + 1);
  }

  if (error) return <p role="alert" className="text-red-400">{error}</p>;
  if (!lista) return <div className="flex justify-center py-16"><Loader2 className="size-6 animate-spin text-zinc-400" /></div>;

  const avisoBase = (
    <div className="mb-4 space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      <label htmlFor="base-publica" className="block text-sm font-semibold text-zinc-200">URL pública que llevan los QR</label>
      <input
        id="base-publica"
        value={baseManual ?? origenDetectado}
        onChange={(e) => setBaseManual(e.target.value)}
        className="h-11 w-full rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 font-mono text-sm text-zinc-100"
        placeholder="https://feria.tudominio.es"
      />
      {!baseValida && <p className="text-sm text-red-400">Escribe una dirección que empiece por http:// o https://</p>}
      {baseValida && esLocal && (
        <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-300">
          Esta dirección solo funciona en este ordenador: los móviles no podrán abrir los QR. Publica la app en una URL HTTPS real
          (ver README, «Publicar con URL real») y escribe aquí esa dirección antes de imprimir.
        </p>
      )}
      {baseValida && esHttp && (
        <p className="text-sm text-amber-300">Funciona, pero algunos móviles bloquean http://. Lo ideal es https://.</p>
      )}
      {baseManual !== null && (
        <button type="button" onClick={() => setBaseManual(null)} className="text-xs text-zinc-400 underline-offset-2 hover:underline">
          Restaurar la dirección detectada por este navegador
        </button>
      )}
    </div>
  );

  if (lista.length === 0) {
    return (
      <>{avisoBase}<div className="rounded-2xl border border-dashed border-zinc-700 p-10 text-center">
        <p className="text-lg font-bold text-zinc-200">Todavía no tienes cuestionarios</p>
        <p className="mt-1 text-sm text-zinc-400">Crea el primero: se generará su QR automáticamente para la mesa.</p>
      </div></>
    );
  }

  return (
    <>
    {avisoBase}
    <ul className="grid gap-4 sm:grid-cols-2">
      {lista.map((c) => {
        const abierto = qrAbierto === c.id;
        return (
          <li key={c.id} className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="break-words text-lg font-bold text-zinc-50">{c.titulo}</h3>
                {c.mesa && <span className="shrink-0 rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-bold text-zinc-200">Mesa {c.mesa}</span>}
              </div>
              {c.descripcion && <p className="mt-1 line-clamp-2 text-sm text-zinc-400">{c.descripcion}</p>}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-zinc-950/60 p-2">
                <p className="flex items-center justify-center gap-1 text-xl font-black text-zinc-50"><Users className="size-4 text-rose-400" />{c.completados}</p>
                <p className="text-[11px] text-zinc-500">completados</p>
              </div>
              <div className="rounded-xl bg-zinc-950/60 p-2">
                <p className="text-xl font-black text-zinc-50">{c.preguntas.length}</p>
                <p className="text-[11px] text-zinc-500">preguntas</p>
              </div>
              <div className="rounded-xl bg-zinc-950/60 p-2">
                <p className="flex items-center justify-center gap-1 text-xl font-black text-amber-300">
                  {c.media !== null ? <><Star className="size-4 fill-current" />{c.media.toFixed(1)}</> : "–"}
                </p>
                <p className="text-[11px] text-zinc-500">{c.escala ? `media (${ETIQUETA_ESCALA[c.escala]})` : "sin valoración"}</p>
              </div>
            </div>

            {abierto && <QrTarjeta url={`${origen}/q/${c.id}`} titulo={c.titulo} mesa={c.mesa} />}

            <div className="mt-auto grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setQrAbierto(abierto ? null : c.id)} className="border-zinc-700 bg-zinc-800/60">
                <QrCode className="mr-1 size-4" />{abierto ? "Ocultar QR" : "Ver QR"}
              </Button>
              <Link href={`/creador/editar/${c.id}`} className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 text-sm font-medium text-zinc-100 hover:bg-zinc-700">
                <Pencil className="mr-1 size-4" />Editar
              </Link>
              <Link href={`/q/${c.id}`} className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800/60 px-3 text-sm font-medium text-zinc-100 hover:bg-zinc-700">
                <ExternalLink className="mr-1 size-4" />Probar
              </Link>
              <Button variant="outline" onClick={() => borrar(c)} className="border-red-900/60 bg-red-950/30 text-red-300 hover:bg-red-950/60">
                <Trash2 className="mr-1 size-4" />Borrar
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
    </>
  );
}
