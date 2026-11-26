"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { withBase } from "@/lib/base";
import { ETIQUETA_ESCALA } from "@/lib/escala";
import { nuevoId } from "@/lib/id";
import { cn } from "@/lib/utils";
import type { Cuestionario, Escala, Pregunta } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MIN_OPCIONES = 3;
const MAX_OPCIONES = 6;

type Borrador = {
  id: string;
  texto: string;
  opciones: { id: string; texto: string }[];
  correcta: number | null;
};

const preguntaVacia = (): Borrador => ({
  id: nuevoId(),
  texto: "",
  opciones: Array.from({ length: MIN_OPCIONES }, () => ({ id: nuevoId(), texto: "" })),
  correcta: null,
});

export function EditorCuestionario({ inicial }: { inicial?: Cuestionario }) {
  const router = useRouter();
  const [titulo, setTitulo] = useState(inicial?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [mesa, setMesa] = useState(inicial?.mesa ?? "");
  const [escala, setEscala] = useState<Escala>(inicial?.escala ?? 10);
  const [preguntas, setPreguntas] = useState<Borrador[]>(
    inicial ? inicial.preguntas.map((p: Pregunta) => ({ ...p })) : [preguntaVacia()]
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const editando = !!inicial;

  function actualizarPregunta(idx: number, cambios: Partial<Borrador>) {
    setPreguntas((ps) => ps.map((p, i) => (i === idx ? { ...p, ...cambios } : p)));
  }

  function cambiarOpcion(idx: number, oi: number, texto: string) {
    setPreguntas((ps) =>
      ps.map((p, i) => (i === idx ? { ...p, opciones: p.opciones.map((o, j) => (j === oi ? { ...o, texto } : o)) } : p))
    );
  }

  function añadirOpcion(idx: number) {
    setPreguntas((ps) =>
      ps.map((p, i) => (i === idx && p.opciones.length < MAX_OPCIONES ? { ...p, opciones: [...p.opciones, { id: nuevoId(), texto: "" }] } : p))
    );
  }

  function quitarOpcion(idx: number, oi: number) {
    setPreguntas((ps) =>
      ps.map((p, i) => {
        if (i !== idx || p.opciones.length <= MIN_OPCIONES) return p;
        const opciones = p.opciones.filter((_, j) => j !== oi);
        let correcta = p.correcta;
        if (correcta === oi) correcta = null;
        else if (correcta !== null && correcta > oi) correcta = correcta - 1;
        return { ...p, opciones, correcta };
      })
    );
  }

  // Pulsar la correcta otra vez la desmarca (es opcional)
  function marcarCorrecta(idx: number, oi: number) {
    actualizarPregunta(idx, { correcta: preguntas[idx].correcta === oi ? null : oi });
  }

  function quitarPregunta(idx: number) {
    setPreguntas((ps) => ps.filter((_, i) => i !== idx));
  }

  async function guardar() {
    setGuardando(true);
    setError("");
    const cuerpo = {
      titulo,
      descripcion,
      mesa,
      escala,
      preguntas: preguntas.map((p) => ({ id: p.id, texto: p.texto, opciones: p.opciones.map((o) => ({ texto: o.texto })), correcta: p.correcta })),
    };
    const res = await fetch(withBase(editando ? `/api/cuestionarios/${inicial!.id}` : "/api/cuestionarios"), {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) {
      router.push("/creador");
      router.refresh();
    } else {
      setError(data?.error ?? "Error de conexión. Inténtalo de nuevo.");
      setGuardando(false);
    }
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-4">
        <Link href="/creador" className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200">
          <ArrowLeft className="size-4" />Volver a mi panel
        </Link>
        <h1 className="text-2xl font-black">{editando ? "Editar cuestionario" : "Nuevo cuestionario"}</h1>
        <p className="mt-1 text-sm text-zinc-400">Al guardar se genera su QR para que los visitantes lo escaneen desde la mesa.</p>

        {/* Datos generales */}
        <section className="mt-6 space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <div className="space-y-1.5">
              <Label htmlFor="titulo">Título del curso o proyecto *</Label>
              <Input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={80} placeholder="Robótica con Arduino" className="h-11 border-zinc-700 bg-zinc-800/60" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mesa">Nº de mesa</Label>
              <Input id="mesa" value={mesa} onChange={(e) => setMesa(e.target.value)} maxLength={30} placeholder="05" className="h-11 border-zinc-700 bg-zinc-800/60" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="descripcion">Descripción breve</Label>
            <Textarea id="descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={300} rows={2} placeholder="Qué hacemos en esta mesa y qué vamos a preguntar." className="resize-none border-zinc-700 bg-zinc-800/60" />
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium text-zinc-200">¿Qué valoración quieres pedir al final?</legend>
            <div className="grid grid-cols-3 gap-2">
              {([0, 10, 20] as Escala[]).map((e) => (
                <label
                  key={e}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-xl border-2 px-2 py-3 text-center text-sm font-semibold transition",
                    escala === e ? "border-amber-400 bg-amber-400/15 text-amber-200" : "border-zinc-700 bg-zinc-800/60 text-zinc-300 hover:border-zinc-500"
                  )}
                >
                  <input type="radio" name="escala" value={e} checked={escala === e} onChange={() => setEscala(e)} className="sr-only" />
                  {ETIQUETA_ESCALA[e]}
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        {/* Preguntas */}
        <section className="mt-6 space-y-4">
          {preguntas.map((p, idx) => (
            <article key={p.id} className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-start gap-3">
                <span className="mt-2 flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-sm font-black text-rose-300">{idx + 1}</span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Label htmlFor={`p-${p.id}`} className="text-zinc-300">Pregunta *</Label>
                  <Input id={`p-${p.id}`} value={p.texto} onChange={(e) => actualizarPregunta(idx, { texto: e.target.value })} maxLength={300} placeholder="¿Qué sensor usa el robot?" className="h-11 border-zinc-700 bg-zinc-800/60" />
                </div>
                {preguntas.length > 1 && (
                  <button type="button" onClick={() => quitarPregunta(idx)} aria-label="Quitar pregunta" className="mt-7 flex size-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-950/50 hover:text-red-400">
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2 pl-11">
                <p className="text-xs text-zinc-500">
                  Respuestas (mínimo {MIN_OPCIONES}). Pulsa <strong className="text-emerald-400">Correcta</strong> en la buena para dar feedback al visitante; es opcional.
                </p>
                {p.opciones.map((o, oi) => {
                  const esCorrecta = p.correcta === oi;
                  return (
                    <div key={o.id} className="flex items-center gap-2">
                      <span className="w-6 shrink-0 text-center text-sm font-bold text-zinc-500">{String.fromCharCode(65 + oi)}</span>
                      <Input
                        value={o.texto}
                        onChange={(e) => cambiarOpcion(idx, oi, e.target.value)}
                        maxLength={200}
                        aria-label={`Respuesta ${String.fromCharCode(65 + oi)} de la pregunta ${idx + 1}`}
                        placeholder={`Respuesta ${oi + 1}`}
                        className={cn("h-10 flex-1 border-zinc-700 bg-zinc-800/60", esCorrecta && "border-emerald-500/70")}
                      />
                      <button
                        type="button"
                        onClick={() => marcarCorrecta(idx, oi)}
                        aria-pressed={esCorrecta}
                        className={cn(
                          "flex h-10 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition",
                          esCorrecta ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-zinc-700 text-zinc-500 hover:text-zinc-300"
                        )}
                      >
                        <CheckCircle2 className="size-4" />Correcta
                      </button>
                      {p.opciones.length > MIN_OPCIONES && (
                        <button type="button" onClick={() => quitarOpcion(idx, oi)} aria-label="Quitar respuesta" className="flex size-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-red-400">
                          <X className="size-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
                {p.opciones.length < MAX_OPCIONES && (
                  <Button type="button" variant="outline" size="sm" onClick={() => añadirOpcion(idx)} className="mt-1 border-dashed border-zinc-600 bg-transparent text-zinc-300 hover:bg-zinc-800">
                    <Plus className="mr-1 size-4" />Añadir más respuestas
                  </Button>
                )}
              </div>
            </article>
          ))}

          <Button type="button" onClick={() => setPreguntas((ps) => [...ps, preguntaVacia()])} disabled={preguntas.length >= 60} className="h-12 w-full rounded-xl border border-dashed border-rose-500/50 bg-rose-500/5 text-rose-200 hover:bg-rose-500/10">
            <Plus className="mr-2 size-5" />Añadir pregunta
          </Button>
        </section>

        {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-zinc-800 bg-zinc-950/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <Button onClick={guardar} disabled={guardando} className="h-12 w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-base font-bold text-white">
            {guardando ? <Loader2 className="mr-2 size-5 animate-spin" /> : <Save className="mr-2 size-5" />}
            {editando ? "Guardar cambios" : "Guardar y generar QR"}
          </Button>
        </div>
      </div>
    </div>
  );
}
