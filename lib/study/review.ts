export const reviewIntervals = [1, 3, 7, 14] as const;
const dayMs = 86_400_000;

export type ReviewGrade = "forgot" | "remembered";
export type Review = { dueAt: number; streak: number; reviewedAt: number };

export function nextReview(previous: Review | undefined, grade: ReviewGrade, now: number): Review {
  const streak = grade === "forgot" ? 0 : Math.min((previous?.streak ?? 0) + 1, reviewIntervals.length);
  const days = reviewIntervals[Math.max(0, streak - 1)];
  return { streak, dueAt: now + days * dayMs, reviewedAt: now };
}

export function reviewQueue(ids: string[], reviews: ReadonlyMap<string, Review>, now: number) {
  const due: { id: string; dueAt: number }[] = [];
  const unseen: string[] = [];
  let nextDue: number | null = null;

  for (const id of ids) {
    const review = reviews.get(id);
    if (!review) unseen.push(id);
    else if (review.dueAt <= now) due.push({ id, dueAt: review.dueAt });
    else nextDue = nextDue === null ? review.dueAt : Math.min(nextDue, review.dueAt);
  }

  due.sort((a, b) => a.dueAt - b.dueAt);
  return { due, unseen, nextDue };
}
