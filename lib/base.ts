/** Prefijo de ruta (basePath) con el que se sirve la app. Vacío en local, p. ej. "/qracer" en producción. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Construye la URL de una ruta interna respetando el basePath (para fetch del cliente). */
export const withBase = (path: string) => `${BASE_PATH}${path}`;
