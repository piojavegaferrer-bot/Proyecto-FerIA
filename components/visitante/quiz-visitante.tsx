"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChevronRight, Loader2, Play, RotateCcw, Send, Star, XCircle } from "lucide-react";
import { withBase } from "@/lib/base";
import { celebrate, celebrateThanks } from "@/lib/celebrate";
import { ETIQUETA_ESCALA } from "@/lib/escala";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { Escala, Pregunta } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SoundToggle } from "@/components/sound-toggle";

export interface CuestionarioPublico {
  id: string;
  titulo: string;
  descripcion: string;
  mesa: string;
  escala: Escala;
  preguntas: Pregunta[];
}

type Fase = "inicio" | "preguntas" | "enviando" | "resultado" | "valorar" | "gracias";

interface Respuesta {
  preguntaId: string;
  elegida: number;
  correcta: number | null;
  acierto: boolean | null;
}

interface Resumen {
  resultadoId: string;
  aciertos: number;
  evaluables: number;
  total: number;
  escala: Escala;
  respuestas: Respuesta[];
}

const LETRAS = ["A", "B", "C", "D", "E", "F"];

export function QuizVisitante({ cuestionario: c }: { cuestionario: CuestionarioPublico }) {
  const [fase, setFase] = useState<Fase>("inicio");
  const [indice, setIndice] = useState(0);
  const [elegidas, setElegidas] = useState<Record<string, number>>({});
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [valorada, setValorada] = useState(false);
  const [puntuacion, setPuntuacion] = useState<number | null>(null);
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState("");
  const [streak, setStreak] = useState(0);

  const total = c.preguntas.length;
  const pregunta = c.preguntas[indice];
  const elegidaActual = pregunta ? elegidas[pregunta.id] : undefined;
  const respondida = elegidaActual !== undefined;
  const ultima = indice === total - 1;
  const progreso = fase === "preguntas" ? ((indice + (respondida ? 1 : 0)) / total) * 100 : 0;
  const conCorreccion = pregunta?.correcta !== null && pregunta?.correcta !== undefined;

  // Al llegar a la pantalla de resultados: celebración según la nota (normalizada a 10)
  useEffect(() => {
    if (fase !== "resultado" || !resumen) return;
    if (resumen.evaluables > 0) {
      celebrate((resumen.aciertos / resumen.evaluables) * 10);
      sfx.finish((resumen.aciertos / resumen.evaluables) * 10);
    } else {
      celebrate(7);
      sfx.finish(7);
    }
  }, [fase, resumen]);

  useEffect(() => {
    if (fase === "gracias") {
      celebrateThanks();
      sfx.thanks();
    }
  }, [fase]);

  function elegir(oi: number) {
    if (respondida || !pregunta) return;
    setElegidas((e) => ({ ...e, [pregunta.id]: oi }));
    if (!conCorreccion) {
      sfx.tap();
      return;
    }
    if (oi === pregunta.correcta) {
      sfx.correct();
      setStreak((s) => s + 1);
    } else {
      sfx.wrong();
      setStreak(0);
    }
  }

  async function enviar() {
    setFase("enviando");
    setError("");
    const respuestas = c.preguntas.map((p) => ({ preguntaId: p.id, elegida: elegidas[p.id] }));
    const res = await fetch(withBase(`/api/cuestionarios/${c.id}/responder`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ respuestas }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) {
      setResumen(data as Resumen);
      setFase("resultado");
    } else {
      setError(data?.error ?? "No se pudo guardar tu resultado. Revisa la conexión e inténtalo de nuevo.");
      setFase("preguntas");
    }
  }

  async function valorar() {
    if (!resumen || puntuacion === null) return;
    setError("");
    const res = await fetch(withBase(`/api/resultados/${resumen.resultadoId}`), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ puntuacion, comentario }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) {
      setValorada(true);
      setFase("gracias");
    } else {
      setError(data?.error ?? "No se pudo enviar la valoración. Inténtalo de nuevo.");
    }
  }

  function reiniciar() {
    setFase("inicio");
    setIndice(0);
    setElegidas({});
    setResumen(null);
    setStreak(0);
    setPuntuacion(null);
    setComentario("");
    setError("");
  }

  // ─── INICIO ───
  if (fase === "inicio") {
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-black px-4 py-4">
        <div className="pointer-events-none absolute -top-48 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-rose-600/15 blur-[140px]" />
        <header className="relative z-10 flex w-full max-w-md items-center justify-between">
          <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">Feria de clases</span>
          <SoundToggle />
        </header>
        <main className="relative z-10 flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 text-center animate-in fade-in zoom-in-95 duration-500">
          <div>
            {c.mesa && <span className="mb-3 inline-block rounded-full border border-zinc-700 bg-zinc-800/80 px-4 py-1 text-sm font-bold text-zinc-200">🪑 Mesa {c.mesa}</span>}
            <h1 className="break-words text-4xl font-black leading-tight tracking-tight text-white">{c.titulo}</h1>
            {c.descripcion && <p className="mt-3 text-zinc-400">{c.descripcion}</p>}
          </div>
          <ul className="w-full space-y-2 rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 text-left text-sm text-zinc-300">
            <li>📝 <strong>{total}</strong> {total === 1 ? "pregunta" : "preguntas"} tipo test</li>
            {c.escala !== 0 && <li>⭐ Al final podrás <strong>valorar</strong> la mesa ({ETIQUETA_ESCALA[c.escala].toLowerCase()})</li>}
          </ul>
          {total === 0 ? (
            <p className="text-zinc-500">Este cuestionario todavía no tiene preguntas.</p>
          ) : (
            <Button onClick={() => setFase("preguntas")} className="h-14 w-full rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-lg font-bold text-white shadow-[0_0_25px_rgba(225,29,72,0.35)]">
              <Play className="mr-2 size-5 fill-current" />Empezar
            </Button>
          )}
        </main>
      </div>
    );
  }

  // ─── PREGUNTAS ───
  if (fase === "preguntas" || fase === "enviando") {
    return (
      <div className="flex min-h-dvh flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-black">
        <header className="sticky top-0 z-20 border-b border-zinc-800/70 bg-zinc-950/90 px-4 pb-3 pt-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-zinc-100">{c.titulo}</p>
              {c.mesa && <p className="text-xs text-zinc-500">Mesa {c.mesa}</p>}
            </div>
            <div className="flex items-center gap-2">
              <div className={cn("flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold", streak >= 2 ? "border-amber-500/40 bg-amber-500/15 text-amber-300" : "border-zinc-700/60 bg-zinc-800/70 text-zinc-400")}>
                🔥 {streak}
              </div>
              <SoundToggle />
            </div>
          </div>
          <div className="mx-auto mt-3 max-w-2xl">
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Pregunta <strong className="text-zinc-100">{indice + 1}</strong> de {total}</span>
              <span className="font-semibold text-zinc-300">{Math.round(progreso)}%</span>
            </div>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progreso)} className="h-2.5 overflow-hidden rounded-full bg-zinc-800 ring-1 ring-zinc-700/50">
              <div className="h-full rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-400 transition-all duration-700 ease-out" style={{ width: `${progreso}%` }} />
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6">
          <div key={pregunta.id} className="animate-in fade-in slide-in-from-right-6 duration-300">
            <h2 className="text-xl font-bold leading-snug text-zinc-50 sm:text-2xl">{pregunta.texto}</h2>
            <div className="mt-5 flex flex-col gap-3">
              {pregunta.opciones.map((o, oi) => {
                const esCorrecta = conCorreccion && oi === pregunta.correcta;
                const esElegida = elegidaActual === oi;
                const mostrarMal = respondida && esElegida && conCorreccion && !esCorrecta;
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={respondida || fase === "enviando"}
                    onClick={() => elegir(oi)}
                    className={cn(
                      "flex min-h-14 items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-all duration-200",
                      !respondida && "border-zinc-700/70 bg-zinc-800/60 text-zinc-100 hover:border-rose-500/60 hover:bg-zinc-800 active:scale-[0.98]",
                      respondida && esCorrecta && "animate-qr-pop border-emerald-500 bg-emerald-500/20 text-emerald-100",
                      mostrarMal && "animate-qr-shake border-red-500 bg-red-500/20 text-red-100",
                      respondida && !esCorrecta && !mostrarMal && !esElegida && "border-zinc-800 bg-zinc-900/40 text-zinc-500",
                      respondida && esElegida && !conCorreccion && "border-rose-500 bg-rose-500/15 text-rose-100"
                    )}
                  >
                    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold",
                      !respondida ? "bg-zinc-700/60 text-zinc-200" : esCorrecta ? "bg-emerald-500 text-white" : mostrarMal ? "bg-red-500 text-white" : "bg-zinc-800 text-zinc-600")}>
                      {LETRAS[oi]}
                    </span>
                    <span className="flex-1 text-[0.95rem] leading-snug sm:text-base">{o.texto}</span>
                    {respondida && esCorrecta && <CheckCircle2 className="size-6 shrink-0 text-emerald-400" />}
                    {mostrarMal && <XCircle className="size-6 shrink-0 text-red-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {respondida && conCorreccion && (
            <div aria-live="polite" className={cn("animate-in fade-in slide-in-from-bottom-3 rounded-2xl border p-4 duration-300", elegidaActual === pregunta.correcta ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-500/40 bg-red-500/10")}>
              <p className={cn("font-bold", elegidaActual === pregunta.correcta ? "text-emerald-300" : "text-red-300")}>
                {elegidaActual === pregunta.correcta ? "¡Correcto! 🎉" : "¡Casi! La respuesta correcta está en verde"}
              </p>
            </div>
          )}
          {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
        </main>

        <footer className="sticky bottom-0 border-t border-zinc-800/70 bg-zinc-950/90 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
          <div className="mx-auto max-w-2xl">
            {ultima ? (
              <Button onClick={enviar} disabled={!respondida || fase === "enviando"} className="h-12 w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-base font-bold text-white disabled:opacity-40">
                {fase === "enviando" ? <Loader2 className="mr-2 size-5 animate-spin" /> : <Send className="mr-2 size-5" />}
                Ver mi resultado
              </Button>
            ) : (
              <Button onClick={() => { sfx.tap(); setIndice((i) => i + 1); }} disabled={!respondida} className="h-12 w-full rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-base font-bold text-white disabled:opacity-40">
                Siguiente<ChevronRight className="ml-1 size-5" />
              </Button>
            )}
          </div>
        </footer>
      </div>
    );
  }

  // ─── RESULTADO ───
  if (fase === "resultado" && resumen) {
    const sinCorreccion = resumen.evaluables === 0;
    const nota10 = sinCorreccion ? null : (resumen.aciertos / resumen.evaluables) * 10;
    const tier = nota10 === null ? null : tierDe(nota10);
    return (
      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 px-4 py-8">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-rose-600/20 blur-[120px]" />
        <div className="relative z-10 mx-auto flex max-w-md flex-col items-center gap-5 text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="animate-qr-bounce-in text-7xl" aria-hidden>{tier ? tier.emoji : "🙌"}</div>
          <div>
            <p className="text-sm text-zinc-400">Tu resultado en</p>
            <h1 className="text-2xl font-black text-zinc-50">{c.titulo}</h1>
          </div>

          {sinCorreccion ? (
            <p className="text-lg text-zinc-200">¡Gracias por completar el cuestionario!</p>
          ) : (
            <>
              <div className="flex items-baseline justify-center gap-1">
                <span className={cn("bg-gradient-to-br bg-clip-text text-7xl font-black tabular-nums text-transparent", tier!.color)}>
                  {resumen.aciertos}
                </span>
                <span className="text-2xl font-bold text-zinc-500">/{resumen.evaluables}</span>
              </div>
              <span className={cn("rounded-full bg-gradient-to-r px-4 py-1.5 text-sm font-extrabold text-white shadow-lg", tier!.color)}>{tier!.badge}</span>
              <p className="text-zinc-300">{tier!.msg}</p>
            </>
          )}

          {resumen.respuestas.some((r) => r.correcta !== null) && (
            <ul className="w-full space-y-2 text-left">
              {c.preguntas.map((p, i) => {
                const r = resumen.respuestas.find((x) => x.preguntaId === p.id);
                if (!r || r.correcta === null) return null;
                return (
                  <li key={p.id} className={cn("rounded-xl border p-3 text-sm", r.acierto ? "border-emerald-500/30 bg-emerald-500/10" : "border-red-500/30 bg-red-500/10")}>
                    <p className="font-semibold text-zinc-100">{i + 1}. {p.texto}</p>
                    <p className={r.acierto ? "text-emerald-300" : "text-red-300"}>
                      Tu respuesta: {p.opciones[r.elegida].texto}
                    </p>
                    {!r.acierto && <p className="text-emerald-300">Correcta: {p.opciones[r.correcta].texto}</p>}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-2 flex w-full flex-col gap-3">
            {c.escala !== 0 && !valorada ? (
              <Button onClick={() => setFase("valorar")} className="h-14 w-full rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-lg font-extrabold text-zinc-900 hover:brightness-105">
                <Star className="mr-2 size-6 fill-current" />Valora este proyecto
              </Button>
            ) : (
              <Button onClick={() => setFase("gracias")} className="h-12 w-full rounded-xl bg-zinc-800 text-zinc-100 hover:bg-zinc-700">Terminar</Button>
            )}
            <Button onClick={reiniciar} variant="outline" className="h-11 w-full rounded-xl border-zinc-700 bg-zinc-800/60 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100">
              <RotateCcw className="mr-2 size-4" />Repetir el cuestionario
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── VALORAR ───
  if (fase === "valorar" && resumen) {
    const escala = resumen.escala;
    return (
      <div className="flex min-h-dvh flex-col bg-gradient-to-br from-zinc-950 via-zinc-900 to-black px-4 py-5">
        <div className="mx-auto w-full max-w-md">
          <button type="button" onClick={() => setFase("resultado")} className="mb-4 text-sm text-zinc-400 hover:text-zinc-200">← Volver al resultado</button>
          <form onSubmit={(e) => { e.preventDefault(); valorar(); }} className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="text-center">
              <h1 className="text-2xl font-black text-zinc-50">Valora este proyecto</h1>
              <p className="mt-1 text-sm text-zinc-400"><strong className="text-zinc-200">{c.titulo}</strong>{c.mesa && <> · Mesa {c.mesa}</>}</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="mb-3 text-center text-sm font-semibold text-zinc-200">Tu nota ({ETIQUETA_ESCALA[escala].toLowerCase()})</p>
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={`Puntuación ${ETIQUETA_ESCALA[escala]}`}>
                {Array.from({ length: escala }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={puntuacion === n}
                    onClick={() => { setPuntuacion(n); sfx.tap(); }}
                    className={cn(
                      "flex h-12 items-center justify-center rounded-xl border-2 text-base font-extrabold transition-all active:scale-90",
                      puntuacion === n
                        ? "scale-105 border-amber-400 bg-gradient-to-br from-amber-400 to-yellow-500 text-zinc-900 shadow-[0_0_18px_rgba(251,191,36,0.45)]"
                        : "border-zinc-700 bg-zinc-800/70 text-zinc-300 hover:border-zinc-500"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-3 h-6 text-center text-sm font-bold text-amber-300" aria-live="polite">
                {puntuacion !== null && `${puntuacion} / ${escala}`}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="comentario" className="text-sm font-medium text-zinc-200">¿Por qué esa nota? <span className="text-zinc-500">(opcional)</span></label>
              <Textarea id="comentario" value={comentario} onChange={(e) => setComentario(e.target.value.slice(0, 600))} rows={4} placeholder="Lo que más te ha gustado o lo que mejorarías…" className="resize-none border-zinc-700 bg-zinc-800/60 text-base text-zinc-100 placeholder:text-zinc-500" />
              <p className="text-right text-xs text-zinc-500">{comentario.length}/600</p>
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

            <Button type="submit" disabled={puntuacion === null} className="h-14 w-full rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-lg font-bold text-white disabled:opacity-40">
              <Send className="mr-2 size-5" />Enviar valoración
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // ─── GRACIAS ───
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-black px-4 py-8">
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="relative z-10 flex max-w-md flex-col items-center gap-5 text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="animate-qr-float text-8xl" aria-hidden>💌</div>
        <h1 className="text-3xl font-black text-zinc-50">¡Gracias!</h1>
        <p className="text-zinc-300">
          {valorada ? <>Tu valoración de <strong className="text-white">{c.titulo}</strong> ayudará al equipo a seguir mejorando.</> : <>Gracias por participar en <strong className="text-white">{c.titulo}</strong>.</>}
        </p>
        <p className="text-sm text-zinc-500">Y no te olvides de visitar el resto de mesas de la feria. 🎪</p>
        <Button onClick={reiniciar} variant="outline" className="mt-3 h-11 rounded-xl border-zinc-700 bg-zinc-800/60 px-6 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100">
          Volver a empezar
        </Button>
      </div>
    </div>
  );
}

function tierDe(nota: number) {
  if (nota >= 9) return { emoji: "🏆", badge: "Experto/a", msg: "¡Increíble! Lo has entendido todo.", color: "from-amber-400 to-yellow-600" };
  if (nota >= 7) return { emoji: "🌟", badge: "Crack", msg: "¡Muy buen trabajo!", color: "from-emerald-400 to-emerald-600" };
  if (nota >= 5) return { emoji: "👍", badge: "Aprobado", msg: "¡Bien! Con otra vuelta lo bordas.", color: "from-sky-400 to-blue-600" };
  return { emoji: "🌱", badge: "Explorador/a", msg: "Ánimo, pregunta al equipo de la mesa y vuelve a intentarlo.", color: "from-rose-400 to-rose-600" };
}
