/** 0 = sin valoración; 10 = de 1 a 10; 20 = de 1 a 20 */
export type Escala = 0 | 10 | 20;

export interface Opcion {
  id: string;
  texto: string;
}

export interface Pregunta {
  id: string;
  texto: string;
  opciones: Opcion[]; // entre 3 y 6
  correcta: number | null; // índice dentro de opciones, o null si el creador no la marcó
}

export interface Cuestionario {
  id: string;
  creadorId: string;
  titulo: string;
  descripcion: string;
  mesa: string;
  escala: Escala;
  preguntas: Pregunta[];
  creadoEn: string;
  actualizadoEn: string;
}

export interface Perfil {
  id: string;
  nombre: string;
  pinHash: string;
  creadoEn: string;
}

export interface RespuestaDada {
  preguntaId: string;
  elegida: number;
  correcta: number | null;
  acierto: boolean | null; // null si no había respuesta correcta marcada
}

export interface Valoracion {
  puntuacion: number;
  comentario: string;
}

export interface Resultado {
  id: string;
  cuestionarioId: string;
  creadorId: string;
  titulo: string;
  mesa: string;
  escala: Escala;
  fecha: string;
  aciertos: number;
  evaluables: number; // preguntas con respuesta correcta marcada
  total: number;
  respuestas: RespuestaDada[];
  valoracion: Valoracion | null;
}
