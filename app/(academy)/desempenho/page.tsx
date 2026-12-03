import type { Metadata } from "next";
import Link from "next/link";
import { ProgressMessage } from "@/components/study-progress";
import { lessons } from "@/lib/curriculum/lessons";
import { chapterCounts, readLessonProgress } from "@/lib/curriculum/progress";

export const metadata: Metadata = { title: "Desempenho" };

export default async function PerformancePage() {
  const progress = await readLessonProgress();

  return (
    <>
      <div className="page-heading"><h1>Desempenho</h1><p>Acompanhe a conclusão das aulas da sua trilha.</p></div>
      <section className="panel study-note" aria-labelledby="progresso-aulas">
        <h2 id="progresso-aulas" className="section-heading">Progresso nas aulas</h2>
        {progress.status !== "ready" ? <ProgressMessage status={progress.status} /> : (
          <>
            <p>{progress.completed.size} de {lessons.length} aulas concluídas</p>
            <ul className="chapter-progress">
              {chapterCounts(progress.completed).map(({ number, title, completed, total }) => (
                <li key={number}>
                  <label htmlFor={`progresso-${number}`}>{title} <span>{completed} de {total} concluídas</span></label>
                  <progress id={`progresso-${number}`} max={total} value={completed} />
                </li>
              ))}
            </ul>
            <Link className="inline-link" href="/aulas">Voltar à trilha</Link>
          </>
        )}
      </section>
    </>
  );
}
