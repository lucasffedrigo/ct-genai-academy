import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { chapterCounts } from "@/lib/curriculum/lessons";

export function ProgressMessage({ status }: { status: "signed-out" | "unavailable" }) {
  if (status === "unavailable") {
    return <p role="status">O progresso está temporariamente indisponível. Atualize a página para tentar novamente.</p>;
  }

  return <p><Link className="inline-link" href="/entrar">Entre na sua conta</Link> para salvar e acompanhar suas conclusões.</p>;
}


export function CompletedLabel({ lesson = false }: { lesson?: boolean }) {
  return <span className="lesson-done"><CircleCheck size={17} aria-hidden="true" /> {lesson ? "Aula concluída" : "Concluída"}</span>;
}

export function ChapterProgress({ completed }: { completed: ReadonlySet<string> }) {
  return (
    <ul className="chapter-progress">
      {chapterCounts(completed).map(({ number, title, completed, total }) => (
        <li key={number}>
          <label htmlFor={`progresso-${number}`}>{title} <span>{completed} de {total} concluídas</span></label>
          <progress id={`progresso-${number}`} max={total} value={completed} />
        </li>
      ))}
    </ul>
  );
}
