import { cards } from "@/lib/curriculum/study-guides";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";
import { reviewQueue, type Review } from "./review";
import { studyEvidence } from "./evidence";

export async function studyState(includeEvidence = false) {
  try {
    const owner = await quizOwner();
    const now = Date.now();
    const [reviews, attempts] = owner ? withQuizStore((store) => [
      store.reviews(owner), includeEvidence ? store.finishedAttempts(owner, now) : [],
    ] as const) : [new Map<string, Review>(), []] as const;
    const queue = reviewQueue(cards.map(({ id }) => id), reviews, now);
    return { status: "ready", reviews, queue, evidence: studyEvidence(attempts) } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}
