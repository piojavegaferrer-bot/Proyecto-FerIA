"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, setMuted, subscribeMuted } from "@/lib/sound";

export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);
  return (
    <button
      type="button"
      aria-label={muted ? "Activar sonido" : "Silenciar sonido"}
      onClick={() => setMuted(!muted)}
      className="flex size-9 items-center justify-center rounded-full border border-zinc-700/70 bg-zinc-800/70 text-zinc-300 transition hover:bg-zinc-700 active:scale-95"
    >
      {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
    </button>
  );
}
