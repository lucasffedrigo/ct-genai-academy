import type { Metadata } from "next";
import Link from "next/link";
import { ChapterProgress, ProgressMessage } from "@/components/study-progress";
import { LocalPerformance } from "@/components/local-study-progress";
import { lessons } from "@/lib/curriculum/lessons";
import { readLessonProgress } from "@/lib/curriculum/progress";

export const metadata: Metadata = { title: "Desempenho" };

export default async function PerformancePage() {
  const progress = await readLessonProgress();

  return (
    <>
      <div className="page-heading"><h1>Desempenho</h1><p>Acompanhe a conclusão das aulas da sua trilha.</p></div>
      <section className="panel study-note" aria-labelledby="progresso-aulas">
        <h2 id="progresso-aulas" className="section-heading">Progresso nas aulas</h2>
        {progress.status === "demo" ? <LocalPerformance /> : progress.status !== "ready" ? (
          <ProgressMessage status={progress.status} />
        ) : (
          <>
            <p>{progress.completed.size} de {lessons.length} aulas concluídas</p>
            <ChapterProgress completed={progress.completed} />
            <Link className="inline-link" href="/aulas">Voltar à trilha</Link>
          </>
        )}
      </section>
    </>
  );
}
