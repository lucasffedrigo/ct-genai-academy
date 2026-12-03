import Link from "next/link";
import { Activity, ArrowDownRight, ArrowRight, BookOpenCheck, ClipboardCheck } from "lucide-react";
import { LocalProgressCount } from "@/components/local-study-progress";
import { chapterCounts, lessons } from "@/lib/curriculum/lessons";
import { readLessonProgress } from "@/lib/curriculum/progress";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";
import { modules } from "@/lib/modules";

export default async function Dashboard() {
  const [progress, completedQuizzes] = await Promise.all([
    readLessonProgress(),
    quizOwner().then((owner) => owner ? withQuizStore((store) => store.countFinished(owner)) : 0).catch(() => null),
  ]);
  const lessonStatus = progress.status === "demo" ? <LocalProgressCount /> : progress.status === "ready"
    ? `${progress.completed.size} de ${lessons.length} aulas concluídas`
    : "Progresso indisponível";
  const chapterProgress = progress.status === "ready" ? chapterCounts(progress.completed) : null;
  const chapterStatus = progress.status === "demo" ? <LocalProgressCount byChapter /> : chapterProgress
    ? `${chapterProgress.filter(({ completed, total }) => completed === total).length} de ${chapterProgress.length} capítulos concluídos`
    : "Progresso indisponível";

  const indicators = [
    { label: "Aulas concluídas", status: lessonStatus, icon: BookOpenCheck, color: "violet" },
    { label: "Simulados realizados", status: completedQuizzes === null ? "Histórico indisponível" : completedQuizzes > 0 ? `${completedQuizzes} ${completedQuizzes === 1 ? "treino encerrado" : "treinos encerrados"}` : "Sem treinos encerrados", icon: ClipboardCheck, color: "blue" },
    { label: "Capítulos concluídos", status: chapterStatus, icon: Activity, color: "green" },
  ];

  return (
    <>
      <div className="page-heading">
        <h1>Dashboard</h1>
        <p>Seu espaço de preparação para a certificação CT-GenAI.</p>
      </div>
      <section className="hero" aria-labelledby="trilha">
        <div className="hero-copy">
          <span className="hero-label">ISTQB CT-GenAI · v1.1</span>
          <h2 id="trilha">Prepare-se para a<br className="hidden sm:block" /> certificação CT-GenAI</h2>
          <p>Estude em português com aulas, exercícios de revisão e referências oficiais em um só lugar.</p>
          <Link href="/biblioteca" className="hero-link">Consultar referências <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="hero-art" aria-hidden="true"><span /><span /><span /><i /><b /></div>
      </section>
      <section aria-labelledby="progresso">
        <h2 id="progresso" className="section-heading">Seu progresso</h2>
        <div className="indicator-grid">
          {indicators.map(({ label, status, icon: Icon, color }) => (
            <article key={label} className="panel indicator">
              <span className={`tile-icon ${color}`}><Icon size={20} aria-hidden="true" /></span>
              <div><h3>{label}</h3><p>{status}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="modulos">
        <h2 id="modulos" className="section-heading">Módulos de estudo</h2>
        <div className="module-grid">
          {modules.map(({ slug, title, description, icon: Icon, color }) => (
            <Link key={slug} href={`/${slug}`} className="panel module-link">
              <span className={`tile-icon ${color}`}><Icon size={20} aria-hidden="true" /></span>
              <ArrowDownRight className="module-arrow" size={18} aria-hidden="true" />
              <h3>{title}</h3><p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
