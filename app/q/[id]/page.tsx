import { notFound } from "next/navigation";
import { QuizVisitante } from "@/components/visitante/quiz-visitante";
import { leerColeccion } from "@/lib/storage";
import type { Cuestionario } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Página a la que apunta el QR de cada mesa. */
export default async function Cuestionario({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const c = (await leerColeccion<Cuestionario>("cuestionarios.json")).find((x) => x.id === id);
  if (!c) notFound();
  // Solo los datos que necesita el visitante (sin el creador ni los metadatos internos).
  const publico = {
    id: c.id,
    titulo: c.titulo,
    descripcion: c.descripcion,
    mesa: c.mesa,
    escala: c.escala,
    preguntas: c.preguntas,
  };
  return <QuizVisitante cuestionario={publico} />;
}
