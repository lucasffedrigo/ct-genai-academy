import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { ProgressMessage } from "@/components/study-progress";
import { chapters } from "@/lib/curriculum/lessons";
import { readLessonProgress } from "@/lib/curriculum/progress";

export const metadata: Metadata = { title: "Aulas" };

export default async function LessonsPage() {
  const progress = await readLessonProgress();

  return (
    <>
      <div className="page-heading">
        <h1>Aulas</h1>
        <p>Trilha de estudo pelos cinco capítulos do syllabus CT-GenAI v1.1.</p>
      </div>
      {progress.status !== "ready" && <div className="panel study-note"><ProgressMessage status={progress.status} /></div>}
      <nav aria-label="Capítulos da trilha" className="panel chapter-nav">
        <ol>
          {chapters.map(({ number, title }) => (
            <li key={number}><a className="inline-link" href={`#capitulo-${number}`}>{number}. {title}</a></li>
          ))}
        </ol>
      </nav>
      {chapters.map(({ number, title, lessons }) => (
        <section key={number} id={`capitulo-${number}`} aria-labelledby={`titulo-${number}`}>
          <h2 className="section-heading" id={`titulo-${number}`}>{number}. {title}</h2>
          <ul className="panel lesson-list">
            {lessons.map(({ id, level, slug, title }) => {
              const done = progress.status === "ready" && progress.completed.has(slug);
              return (
                <li key={id}>
                  <Link className="lesson-link" href={`/aulas/${slug}`}>
                    <span><strong>{title}</strong><small>{id} · {level}</small></span>
                    {done ? <span className="lesson-done"><CircleCheck size={17} aria-hidden="true" /> Concluída</span>
                      : <ArrowRight size={17} aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
