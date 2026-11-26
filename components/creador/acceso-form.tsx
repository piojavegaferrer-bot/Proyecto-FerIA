"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, LogIn } from "lucide-react";
import { withBase } from "@/lib/base";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoAusiasBlanco } from "@/components/logos/ausias-logo";

export function AccesoForm() {
  const router = useRouter();
  const [modo, setModo] = useState<"entrar" | "crear">("entrar");
  const [nombre, setNombre] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    const res = await fetch(withBase(modo === "entrar" ? "/api/acceso/entrar" : "/api/acceso/registro"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, pin }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) {
      router.push("/creador");
      router.refresh();
    } else {
      setError(data?.error ?? "Error de conexión. Inténtalo de nuevo.");
      setEnviando(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black px-4 py-8">
      <LogoAusiasBlanco className="h-8" />
      <div className="w-full max-w-sm space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 text-zinc-100">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-800/70 p-1" role="tablist">
          {(["entrar", "crear"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={modo === m}
              onClick={() => {
                setModo(m);
                setError("");
              }}
              className={cn(
                "flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition",
                modo === m ? "bg-rose-600 text-white shadow" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {m === "entrar" ? <LogIn className="size-4" /> : <UserPlus className="size-4" />}
              {m === "entrar" ? "Entrar" : "Crear perfil"}
            </button>
          ))}
        </div>

        <form onSubmit={enviar} className="space-y-4">
          <p className="text-sm text-zinc-400">
            {modo === "entrar"
              ? "Entra con el nombre de tu perfil de creador."
              : "Crea un perfil para tu mesa o grupo. Guardará tus cuestionarios y sus resultados."}
          </p>
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del perfil</Label>
            <Input
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={modo === "crear" ? "Robótica 2º DAM" : ""}
              maxLength={40}
              autoComplete="username"
              className="h-11 border-zinc-700 bg-zinc-800/60"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pin">Contraseña</Label>
            <Input
              id="pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={50}
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
              className="h-11 border-zinc-700 bg-zinc-800/60"
            />
            {modo === "crear" && <p className="text-xs text-zinc-500">Mínimo 4 caracteres. Guárdala: la necesitarás para volver a entrar.</p>}
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <Button
            type="submit"
            disabled={enviando || nombre.trim().length < 2 || pin.length < 4}
            className="h-12 w-full bg-gradient-to-r from-red-600 to-rose-600 text-base font-bold text-white"
          >
            {enviando && <Loader2 className="mr-2 size-4 animate-spin" />}
            {modo === "entrar" ? "Entrar" : "Crear perfil y entrar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
