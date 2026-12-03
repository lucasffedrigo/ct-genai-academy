import { cards } from "@/lib/curriculum/study-guides";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";
import { reviewQueue } from "./review";
import { studyEvidence } from "./evidence";

export async function studyState(includeEvidence = false) {
  const now = Date.now();
  const owner = await quizOwner();
  const [reviews, attempts] = owner ? withQuizStore((store) => [
    store.reviews(owner), includeEvidence ? store.finishedAttempts(owner, now) : [],
  ] as const) : [new Map(), []] as const;
  const queue = reviewQueue(cards.map(({ id }) => id), reviews, now);
  return { owner, reviews, queue, evidence: studyEvidence(attempts) };
}
