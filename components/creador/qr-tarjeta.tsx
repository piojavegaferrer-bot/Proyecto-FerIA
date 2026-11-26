"use client";

import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { tarjetaQr } from "@/lib/qr-tarjeta";
import { Button } from "@/components/ui/button";

interface Props {
  url: string;
  titulo: string;
  mesa: string;
}

/** Muestra el QR del cuestionario con botones para descargarlo o imprimirlo. */
export function QrTarjeta({ url, titulo, mesa }: Props) {
  const [imagen, setImagen] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    tarjetaQr(url, titulo, mesa).then((img) => vivo && setImagen(img));
    return () => {
      vivo = false;
    };
  }, [url, titulo, mesa]);

  function descargar() {
    if (!imagen) return;
    const a = document.createElement("a");
    a.href = imagen;
    a.download = `qr-${titulo.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    a.click();
  }

  function imprimir() {
    if (!imagen) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><body style="margin:0;display:flex;justify-content:center"><img src="${imagen}" style="width:90mm" onload="window.print()"/></body></html>`);
    w.document.close();
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
      {imagen ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagen} alt={`Código QR de ${titulo}`} className="w-full max-w-[220px] rounded-lg bg-white" />
      ) : (
        <div className="aspect-[900/1120] w-full max-w-[220px] animate-pulse rounded-lg bg-zinc-800" />
      )}
      <p className="break-all text-center text-xs text-zinc-500">{url}</p>
      <div className="flex w-full gap-2">
        <Button size="sm" onClick={descargar} disabled={!imagen} className="flex-1 bg-emerald-600 text-white hover:bg-emerald-500">
          <Download className="mr-1 size-4" />PNG
        </Button>
        <Button size="sm" variant="outline" onClick={imprimir} disabled={!imagen} className="flex-1 border-zinc-700 bg-zinc-800/60">
          <Printer className="mr-1 size-4" />Imprimir
        </Button>
      </div>
    </div>
  );
}
