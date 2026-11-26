import QRCode from "qrcode";

/** Tarjeta PNG imprimible: QR + título del cuestionario + mesa. Se ejecuta en el navegador. */
export async function tarjetaQr(url: string, titulo: string, mesa: string): Promise<string> {
  const W = 900;
  const H = 1120;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#e11d48";
  ctx.fillRect(0, 0, W, 120);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "800 44px system-ui, sans-serif";
  ctx.fillText("FERIA DE CLASES", W / 2, 76);

  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, url, { width: 700, margin: 1, errorCorrectionLevel: "M", color: { dark: "#111827", light: "#ffffff" } });
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 4;
  ctx.strokeRect(70, 160, 760, 760);
  ctx.drawImage(qr, 100, 190, 700, 700);

  ctx.fillStyle = "#111827";
  ctx.font = "800 60px system-ui, sans-serif";
  ctx.fillText(ajustar(ctx, titulo, W - 100), W / 2, 990);

  if (mesa) {
    const etiqueta = `Mesa ${mesa}`;
    ctx.font = "800 38px system-ui, sans-serif";
    const w = ctx.measureText(etiqueta).width + 60;
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.roundRect((W - w) / 2, 1015, w, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(etiqueta, W / 2, 1060);
  }
  ctx.fillStyle = "#6b7280";
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.fillText("Escanea · Responde · Valora", W / 2, 1105);
  return canvas.toDataURL("image/png");
}

function ajustar(ctx: CanvasRenderingContext2D, texto: string, maxW: number) {
  let size = 60;
  while (ctx.measureText(texto).width > maxW && size > 32) {
    size -= 2;
    ctx.font = `800 ${size}px system-ui, sans-serif`;
  }
  let out = texto;
  while (ctx.measureText(out).width > maxW && out.length > 1) out = out.slice(0, -1);
  return out === texto ? out : `${out.trimEnd()}…`;
}
