import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { LocalLessonCompletion } from "@/components/local-study-progress";
import { CompletedLabel, ProgressMessage } from "@/components/study-progress";
import { findLesson, lessons } from "@/lib/curriculum/lessons";
import { studyGuides } from "@/lib/curriculum/study-guides";
import { resourcesFor } from "@/lib/curriculum/resources";
import { readLessonProgress } from "@/lib/curriculum/progress";
import { syllabus, syllabusPage } from "@/lib/curriculum/sources";
import { completeLesson } from "./actions";

export function generateStaticParams() {
  return lessons.map(({ slug }) => ({ aula: slug }));
}

export async function generateMetadata({ params }: PageProps<"/aulas/[aula]">): Promise<Metadata> {
  return { title: findLesson((await params).aula)?.title };
}

export default async function LessonPage({ params, searchParams }: PageProps<"/aulas/[aula]">) {
  const lesson = findLesson((await params).aula);
  if (!lesson) notFound();

  const [progress, { erro }] = await Promise.all([readLessonProgress(), searchParams]);
  const guide = studyGuides[lesson.section];
  const resources = resourcesFor(lesson.section);
  const completed = progress.status === "ready" && progress.completed.has(lesson.slug);
  const next = lessons[lessons.indexOf(lesson) + 1];

  return (
    <div className="lesson-page">
      <Link className="lesson-back inline-link" href={`/aulas#capitulo-${lesson.chapter}`}>
        <ArrowLeft size={17} aria-hidden="true" /> Voltar para a trilha
      </Link>
      <div className="page-heading">
        <p className="lesson-code">Capítulo {lesson.chapter} · {lesson.id} · {lesson.level}</p>
        <h1>{lesson.title}</h1>
      </div>
      <article className="panel lesson-body">
        <h2>Objetivo de aprendizagem</h2>
        <p>{lesson.objective}</p>
        <h2>O que você precisa dominar</h2>
        <ul className="lesson-focus">
          {guide.focus.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <h2>Conceito em prática</h2>
        <p>{lesson.explanation}</p>
        <h2>Exemplo comentado</h2>
        <p>{guide.example}</p>
        <h2>Exercício autoral</h2>
        <p>{lesson.practice}</p>
        <h2>Cheque seu entendimento</h2>
        <details className="lesson-check">
          <summary>{guide.question}</summary>
          <p>{guide.answer}</p>
        </details>
        <h2>Fonte e materiais complementares</h2>
        <ul className="lesson-resources">
          <li><a className="inline-link" href={syllabusPage(lesson.page)}>{syllabus.title}, seção {lesson.section}, p. {lesson.page}</a><small>Referência oficial · inglês</small></li>
          {resources.map(({ url, title, kind, publisher, language }) => (
            <li key={url}><a className="inline-link" href={url}>{title}</a><small>{kind} · {publisher} · {language}</small></li>
          ))}
        </ul>
        <Link className="inline-link" href={`/flashcards?cartao=${lesson.slug}`}>Revisar com flashcard</Link>
      </article>

      <section className="panel study-note completion" aria-labelledby="conclusao">
        <h2 id="conclusao">Conclusão da aula</h2>
        {erro === "conclusao" && <p role="alert">Não foi possível salvar a conclusão. Tente novamente.</p>}
        {progress.status === "demo" ? <LocalLessonCompletion slug={lesson.slug} /> : completed ? (
          <p><CompletedLabel lesson /></p>
        ) : progress.status === "ready" ? (
          <form action={completeLesson.bind(null, lesson.slug)}>
            <button className="primary-button" type="submit">Marcar como concluída</button>
          </form>
        ) : (
          <ProgressMessage status={progress.status} />
        )}
      </section>
      {next && (
        <Link className="inline-link lesson-back lesson-next" href={`/aulas/${next.slug}`}>
          Próxima aula: {next.title} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
