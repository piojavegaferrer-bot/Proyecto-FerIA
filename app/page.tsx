import Link from "next/link";
import { ArrowRight, QrCode, Sparkles, Trophy } from "lucide-react";
import { LogoFerIARed } from "@/components/logos/feria-logo";
import { LogoAusiasBlanco } from "@/components/logos/ausias-logo";
import { creadorActual } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const creador = await creadorActual();
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-black px-4 py-5">
      <div className="pointer-events-none absolute -top-48 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-rose-600/15 blur-[140px]" />

      <header className="relative z-10 flex w-full max-w-md items-center justify-between border-b border-zinc-800/60 pb-3">
        <LogoAusiasBlanco className="h-8" />
        <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300">
          Feria de clases
        </span>
      </header>

      <main className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 py-8 text-center animate-in fade-in zoom-in-95 duration-500">
        <LogoFerIARed className="h-auto w-40 drop-shadow-[0_0_20px_rgba(225,29,72,0.4)]" />
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Cuestionarios de cada mesa</h1>
          <p className="mt-3 text-zinc-400">
            Escanea el QR de una mesa, responde su cuestionario y valora el trabajo del equipo.
          </p>
        </div>

        <ul className="w-full space-y-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 text-left text-sm text-zinc-300">
          <li className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400"><QrCode className="size-4" /></span>
            <span><strong>Visitante:</strong> escanea el QR de la mesa</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400"><Sparkles className="size-4" /></span>
            <span><strong>Creador:</strong> crea tu perfil y tus cuestionarios</span>
          </li>
          <li className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400"><Trophy className="size-4" /></span>
            <span>Consulta los resultados de todas las mesas</span>
          </li>
        </ul>

        {creador ? (
          <Link
            href="/creador"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-lg font-bold text-white shadow-[0_0_25px_rgba(225,29,72,0.35)]"
          >
            Ir a mi panel de {creador.nombre} <ArrowRight className="size-5" />
          </Link>
        ) : (
          <Link
            href="/acceso"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-lg font-bold text-white shadow-[0_0_25px_rgba(225,29,72,0.35)]"
          >
            Soy creador: entrar o crear perfil <ArrowRight className="size-5" />
          </Link>
        )}
      </main>

      <footer className="relative z-10 w-full max-w-md border-t border-zinc-800/60 pt-3 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} Proyecto FerIA · CIPFP Ausiàs March
      </footer>
    </div>
  );
}
