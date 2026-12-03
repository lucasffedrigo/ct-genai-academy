import type { Metadata } from "next";
import Link from "next/link";
import { StudyInsights } from "@/components/study-insights";
import { studyState } from "@/lib/study/state";
import { ChapterProgress, ProgressMessage } from "@/components/study-progress";
import { LocalPerformance } from "@/components/local-study-progress";
import { lessons } from "@/lib/curriculum/lessons";
import { readLessonProgress } from "@/lib/curriculum/progress";

export const metadata: Metadata = { title: "Desempenho" };

export default async function PerformancePage() {
  const [progress, study] = await Promise.all([readLessonProgress(), studyState(true)]);

  return (
    <>
      <div className="page-heading"><h1>Desempenho</h1><p>Acompanhe suas aulas, seus treinos e as próximas revisões.</p></div>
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
      {study.status === "ready" ? (
        <StudyInsights evidence={study.evidence} queue={study.queue} />
      ) : (
        <section className="panel study-note" aria-labelledby="progresso-simulados">
          <h2 id="progresso-simulados" className="section-heading">Desempenho nos treinos e revisões</h2>
          <p role="status">O histórico de treinos e revisões está temporariamente indisponível. Atualize a página para tentar novamente.</p>
        </section>
      )}
    </>
  );
}
