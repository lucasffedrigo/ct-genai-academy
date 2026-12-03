"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { ChapterProgress, CompletedLabel } from "./study-progress";
import { chapterCounts, lessons } from "@/lib/curriculum/lessons";

const keyPrefix = "ct-genai:lesson-progress:v1:";
const changeEvent = "ct-genai:lesson-progress";

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key.startsWith(keyPrefix)) notify();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, notify);
  };
}

function readSnapshot() {
  try {
    return lessons.filter(({ slug }) => localStorage.getItem(keyPrefix + slug) === "1")
      .map(({ slug }) => slug).join(",");
  } catch {
    return null;
  }
}

function useLocalProgress() {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => undefined);
  return typeof snapshot === "string" ? new Set(snapshot ? snapshot.split(",") : []) : snapshot;
}

export function LocalLessonCompletion({ slug }: { slug: string }) {
  const completed = useLocalProgress();
  const [failed, setFailed] = useState(false);

  function save() {
    try {
      localStorage.setItem(keyPrefix + slug, "1");
    } catch {
      setFailed(true);
      return;
    }

    setFailed(false);
    window.dispatchEvent(new Event(changeEvent));
  }

  if (completed?.has(slug)) return <p role="status"><CompletedLabel lesson /></p>;

  return (
    <>
      {completed === null || failed ? (
        <p role="alert">Não foi possível salvar o progresso neste navegador. Verifique as permissões de armazenamento.</p>
      ) : (
        <p>A conclusão fica salva neste navegador.</p>
      )}
      <button className="primary-button" type="button" onClick={save} disabled={!completed}>
        Marcar como concluída
      </button>
    </>
  );
}

export function LocalLessonIndicator({ slug }: { slug: string }) {
  const completed = useLocalProgress();
  return completed?.has(slug) ? <CompletedLabel /> : <ArrowRight size={17} aria-hidden="true" />;
}

export function LocalProgressCount({ byChapter = false }: { byChapter?: boolean }) {
  const completed = useLocalProgress();
  if (!completed) return completed === null ? "Progresso indisponível" : "Carregando progresso…";
  if (!byChapter) return `${completed.size} de ${lessons.length} aulas concluídas`;

  const chapters = chapterCounts(completed);
  const count = chapters.filter(({ completed, total }) => completed === total).length;
  return `${count} de ${chapters.length} capítulos concluídos`;
}

export function LocalPerformance() {
  const completed = useLocalProgress();
  if (!completed) return <p>{completed === null ? "Progresso indisponível neste navegador." : "Carregando progresso…"}</p>;

  return (
    <>
      <p>{completed.size} de {lessons.length} aulas concluídas neste navegador</p>
      <ChapterProgress completed={completed} />
      <Link className="inline-link" href="/aulas">Voltar à trilha</Link>
    </>
  );
}
