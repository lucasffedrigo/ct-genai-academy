"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { reviewFlashcard } from "@/app/(academy)/flashcards/actions";

function ReviewButtons() {
  const { pending } = useFormStatus();
  return (
    <div className="flashcard-controls">
      <button name="review" value="forgot" className="account-button" disabled={pending}>Não lembrei</button>
      <button name="review" value="remembered" className="primary-button" disabled={pending}>Lembrei</button>
      {pending && <p role="status">Salvando revisão…</p>}
    </div>
  );
}

export function FlashcardReveal({ id, answer, canReview }: {
  id: string;
  answer: string;
  canReview: boolean;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <>
      <button type="button" className="account-button" aria-expanded={revealed} aria-controls="resposta-cartao"
        onClick={() => setRevealed(!revealed)}>
        {revealed ? "Ocultar resposta" : "Mostrar resposta"}
      </button>
      <div id="resposta-cartao" hidden={!revealed}>
        {revealed && (
          <>
            <p className="flashcard-answer">{answer}</p>
            {canReview && <form action={reviewFlashcard.bind(null, id)}><ReviewButtons /></form>}
          </>
        )}
      </div>
    </>
  );
}

export function ReviewNotice({ nextCard, due }: { nextCard: boolean; due: string }) {
  const notice = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const destination = nextCard ? document.getElementById("pergunta-cartao") : notice.current;
    destination?.focus();
  }, [nextCard, due]);

  return (
    <p ref={notice} role="status" tabIndex={-1} className="study-feedback">
      Revisão salva. Próxima revisão em {due}.
    </p>
  );
}
