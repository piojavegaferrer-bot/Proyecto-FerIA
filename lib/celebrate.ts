"use client";

import confetti from "canvas-confetti";

/** Celebración según la nota (0-10). Respeta "reducir movimiento". */
export function celebrate(score: number) {
  const base = { disableForReducedMotion: true, zIndex: 100 } as const;

  if (score >= 9) {
    // Lluvia grande de confeti desde ambos lados + estrellas
    const end = Date.now() + 2200;
    (function frame() {
      confetti({ ...base, particleCount: 5, angle: 60, spread: 65, origin: { x: 0, y: 0.7 } });
      confetti({ ...base, particleCount: 5, angle: 120, spread: 65, origin: { x: 1, y: 0.7 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
    confetti({ ...base, particleCount: 80, spread: 100, shapes: ["star"], colors: ["#fbbf24", "#f59e0b", "#fde68a"], origin: { y: 0.5 } });
  } else if (score >= 7) {
    confetti({ ...base, particleCount: 130, spread: 90, origin: { y: 0.6 } });
  } else if (score >= 5) {
    confetti({ ...base, particleCount: 60, spread: 70, origin: { y: 0.65 } });
  } else {
    // Ánimo: lluvia suave de brotes/ideas
    const shapes = [confetti.shapeFromText({ text: "🌱", scalar: 3 }), confetti.shapeFromText({ text: "💡", scalar: 3 })];
    confetti({ ...base, particleCount: 28, spread: 120, startVelocity: 18, gravity: 0.7, scalar: 3, shapes, origin: { y: 0.4 } });
  }
}

export function celebrateThanks() {
  confetti({ disableForReducedMotion: true, zIndex: 100, particleCount: 70, spread: 80, origin: { y: 0.6 }, shapes: ["circle"], colors: ["#fb7185", "#f43f5e", "#fda4af", "#fde68a"] });
}
