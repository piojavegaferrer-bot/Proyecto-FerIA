"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList, LogOut, Plus, Table2 } from "lucide-react";
import { withBase } from "@/lib/base";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LogoAusiasBlanco } from "@/components/logos/ausias-logo";
import { CuestionariosTab } from "./cuestionarios-tab";
import { ResultadosTab } from "./resultados-tab";

type Tab = "cuestionarios" | "resultados";

export function PanelCreador({ nombre }: { nombre: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("cuestionarios");

  async function salir() {
    await fetch(withBase("/api/acceso/salir"), { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 pb-16">
        <header className="flex items-center justify-between gap-3 border-b border-zinc-800/70 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <LogoAusiasBlanco className="h-7 shrink-0" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{nombre}</p>
              <p className="text-xs text-zinc-500">Perfil de creador</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={salir} className="text-zinc-400">
            <LogOut className="mr-1 size-4" />Salir
          </Button>
        </header>

        <nav className="mt-4 flex flex-wrap items-center justify-between gap-2" aria-label="Secciones">
          <div className="flex gap-2">
            {([["cuestionarios", "Mis cuestionarios", ClipboardList], ["resultados", "Resultados por mesa", Table2]] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition",
                  tab === id ? "border-rose-500/60 bg-rose-500/15 text-rose-200" : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-zinc-200"
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
          <Link
            href="/creador/nuevo"
            className="flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 text-sm font-bold text-white"
          >
            <Plus className="size-4" />Nuevo cuestionario
          </Link>
        </nav>

        <div className="mt-6">{tab === "cuestionarios" ? <CuestionariosTab /> : <ResultadosTab />}</div>
      </div>
    </div>
  );
}
