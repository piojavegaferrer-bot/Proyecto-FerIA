import type { NextConfig } from "next";

// Prefijo de ruta. Vacío en local; en producción tras un proxy puede ser "/qracer".
// Se define con NEXT_PUBLIC_BASE_PATH (en build) – ver README.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Docker define STANDALONE=1 para generar un servidor mínimo; en local no hace falta.
  output: process.env.STANDALONE === "1" ? "standalone" : undefined,
  basePath,
  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
