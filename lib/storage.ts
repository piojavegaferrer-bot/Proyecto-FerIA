import { promises as fs } from "fs";
import { randomBytes } from "crypto";
import path from "path";

/** Carpeta de datos (JSON). En Docker es un volumen persistente. */
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const ruta = (name: string) => path.join(/*turbopackIgnore: true*/ DATA_DIR, name);

let cola: Promise<unknown> = Promise.resolve();
function enCola<T>(fn: () => Promise<T>): Promise<T> {
  const run = cola.then(fn, fn);
  cola = run.catch(() => undefined);
  return run;
}

async function leer<T>(name: string, vacio: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(ruta(name), "utf8")) as T;
  } catch {
    return vacio;
  }
}

async function escribir(name: string, data: unknown) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${ruta(name)}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, ruta(name));
}

export const leerColeccion = <T>(name: string) => leer<T[]>(name, []);

/** Lee, modifica y guarda en serie para no perder datos con peticiones simultáneas. */
export function modificar<T>(name: string, vacio: T, fn: (data: T) => T | Promise<T>): Promise<T> {
  return enCola(async () => {
    const nuevo = await fn(await leer<T>(name, vacio));
    await escribir(name, nuevo);
    return nuevo;
  });
}

let secretoCache: string | null = null;
/** Clave para firmar las sesiones: SESSION_SECRET o un fichero generado la primera vez. */
export async function secretoSesion(): Promise<string> {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (secretoCache) return secretoCache;
  try {
    secretoCache = (await fs.readFile(ruta(".secreto"), "utf8")).trim();
  } catch {
    secretoCache = randomBytes(32).toString("hex");
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(ruta(".secreto"), secretoCache, "utf8");
  }
  return secretoCache;
}
