import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { leerColeccion, secretoSesion } from "./storage";
import type { Perfil } from "./types";

const scrypt = promisify(scryptCb) as (pin: string, salt: Buffer, len: number) => Promise<Buffer>;

export const COOKIE = "qracer_sesion";
const DURACION_S = 14 * 24 * 3600;

export async function hashPin(pin: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pin, salt, 32);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verificarPin(pin: string, guardado: string) {
  const [saltHex, keyHex] = guardado.split(":");
  if (!saltHex || !keyHex) return false;
  const key = await scrypt(pin, Buffer.from(saltHex, "hex"), 32);
  const esperado = Buffer.from(keyHex, "hex");
  return esperado.length === key.length && timingSafeEqual(esperado, key);
}

const firmar = (payload: string, secreto: string) =>
  createHmac("sha256", secreto).update(payload).digest("base64url");

export async function crearToken(perfilId: string) {
  const exp = Math.floor(Date.now() / 1000) + DURACION_S;
  const payload = Buffer.from(JSON.stringify({ id: perfilId, exp })).toString("base64url");
  return `${payload}.${firmar(payload, await secretoSesion())}`;
}

async function idDeToken(token: string): Promise<string | null> {
  const [payload, firma] = token.split(".");
  if (!payload || !firma) return null;
  const esperada = firmar(payload, await secretoSesion());
  if (firma.length !== esperada.length || !timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) return null;
  try {
    const { id, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return exp > Date.now() / 1000 ? id : null;
  } catch {
    return null;
  }
}

/** Perfil del creador con la sesión abierta, o null. Úsalo en páginas y APIs protegidas. */
export async function creadorActual(): Promise<Perfil | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const id = await idDeToken(token);
  if (!id) return null;
  const perfiles = await leerColeccion<Perfil>("perfiles.json");
  return perfiles.find((p) => p.id === id) ?? null;
}

export async function ponerSesion(res: NextResponse, perfilId: string, req: Request) {
  res.cookies.set(COOKIE, await crearToken(perfilId), {
    httpOnly: true,
    sameSite: "lax",
    secure: req.headers.get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: DURACION_S,
  });
}

export function cerrarSesion(res: NextResponse) {
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
}
