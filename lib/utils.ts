export { cn } from "cn";

/**
 * Calcula los puntos obtenidos en función de los criterios:
 * - 2 puntos por cada minuto de tiempo restante
 * - 0.5 puntos por cada pregunta acertada
 * El resultado se redondea a un valor entero.
 *
 * @param timeRemainingSeconds - Tiempo restante en segundos
 * @param totalCorrect - Total de preguntas acertadas
 * @returns Puntos totales redondeados a un número entero
 */
export function calcularPuntos(timeRemainingSeconds: number, totalCorrect: number): number {
  const remainingMinutes = Math.max(0, timeRemainingSeconds) / 60;
  const correctPoints = Math.max(0, totalCorrect) * 0.5;
  const total = (remainingMinutes * 2) + correctPoints;
  return Math.round(total);
}

export const calculatePoints = calcularPuntos;


