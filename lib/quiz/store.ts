import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { OptionId, Question, QuizSize } from "./bank.ts";
import { nextReview, type Review, type ReviewGrade } from "../study/review.ts";
import { selectQuestions, type Answers } from "./engine.ts";

type AttemptRow = {
  id: string;
  started_at: number;
  deadline_at: number;
  finished_at: number | null;
  questions: string;
  answers: string;
  new_questions: string;
};

function decode(row: AttemptRow) {
  return {
    id: row.id, startedAt: row.started_at, deadlineAt: row.deadline_at, finishedAt: row.finished_at,
    questions: JSON.parse(row.questions) as Question[],
    answers: JSON.parse(row.answers) as Answers,
    newQuestions: JSON.parse(row.new_questions) as string[],
  };
}

export class QuizStore {
  private readonly db: DatabaseSync;

  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        owner TEXT NOT NULL,
        started_at INTEGER NOT NULL,
        deadline_at INTEGER NOT NULL CHECK (deadline_at > started_at),
        finished_at INTEGER CHECK (finished_at BETWEEN started_at AND deadline_at),
        questions TEXT NOT NULL,
        answers TEXT NOT NULL DEFAULT '{}',
        new_questions TEXT NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS quiz_attempts_owner_started
        ON quiz_attempts(owner, started_at DESC);
      CREATE TABLE IF NOT EXISTS flashcard_reviews (
        owner TEXT NOT NULL,
        card_id TEXT NOT NULL,
        due_at INTEGER NOT NULL,
        streak INTEGER NOT NULL CHECK (streak BETWEEN 0 AND 4),
        reviewed_at INTEGER NOT NULL,
        PRIMARY KEY (owner, card_id)
      ) STRICT;
    `);
  }

  close() {
    this.db.close();
  }

  start(owner: string, bank: Question[], size: QuizSize, now = Date.now()) {
    const id = randomUUID();
    const deadline = now + size * 90_000;
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const rows = this.db.prepare(`
        SELECT DISTINCT json_extract(question.value, '$.id') AS id
        FROM quiz_attempts, json_each(questions) AS question
        WHERE owner = ?
      `).all(owner) as { id: string }[];
      const seen = new Set(rows.map(({ id }) => id));
      const questions = selectQuestions(bank, size, seen);
      const newQuestions = questions.filter(({ id }) => !seen.has(id)).map(({ id }) => id);
      this.db.prepare(`
        INSERT INTO quiz_attempts(id, owner, started_at, deadline_at, questions, new_questions)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, owner, now, deadline, JSON.stringify(questions), JSON.stringify(newQuestions));
      this.db.exec("COMMIT");
      return id;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  private expire(owner: string, now: number) {
    this.db.prepare(`
      UPDATE quiz_attempts SET finished_at = deadline_at
      WHERE owner = ? AND finished_at IS NULL AND deadline_at <= ?
    `).run(owner, now);
  }

  get(owner: string, id: string, now = Date.now()) {
    this.expire(owner, now);
    const row = this.db.prepare("SELECT * FROM quiz_attempts WHERE owner = ? AND id = ?")
      .get(owner, id) as AttemptRow | undefined;
    return row ? { ...decode(row), remainingMs: Math.max(0, row.deadline_at - now) } : null;
  }

  list(owner: string, now = Date.now()) {
    this.expire(owner, now);
    const rows = this.db.prepare("SELECT * FROM quiz_attempts WHERE owner = ? ORDER BY started_at DESC, id DESC LIMIT 50")
      .all(owner) as AttemptRow[];
    return rows.map(decode);
  }

  finishedAttempts(owner: string, now = Date.now()) {
    this.expire(owner, now);
    const rows = this.db.prepare(`
      SELECT * FROM quiz_attempts
      WHERE owner = ? AND finished_at IS NOT NULL
      ORDER BY finished_at DESC, id DESC LIMIT 50
    `).all(owner) as (AttemptRow & { finished_at: number })[];
    return rows.map((row) => ({ ...decode(row), finishedAt: row.finished_at }));
  }

  reviews(owner: string) {
    const rows = this.db.prepare(`
      SELECT card_id AS id, due_at AS dueAt, streak, reviewed_at AS reviewedAt
      FROM flashcard_reviews WHERE owner = ?
    `).all(owner) as (Review & { id: string })[];
    return new Map<string, Review>(rows.map(({ id, ...review }) => [id, review]));
  }

  review(owner: string, card: string, grade: ReviewGrade, now = Date.now()) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const previous = this.db.prepare(`
        SELECT due_at AS dueAt, streak, reviewed_at AS reviewedAt
        FROM flashcard_reviews WHERE owner = ? AND card_id = ?
      `).get(owner, card) as Review | undefined;

      if (previous && previous.dueAt > now) {
        this.db.exec("COMMIT");
        return previous;
      }

      const review = nextReview(previous, grade, now);
      this.db.prepare(`
        INSERT INTO flashcard_reviews (owner, card_id, due_at, streak, reviewed_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(owner, card_id) DO UPDATE SET
          due_at = excluded.due_at, streak = excluded.streak, reviewed_at = excluded.reviewed_at
      `).run(owner, card, review.dueAt, review.streak, review.reviewedAt);
      this.db.exec("COMMIT");
      return review;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  countFinished(owner: string, now = Date.now()) {
    this.expire(owner, now);
    const row = this.db.prepare("SELECT count(*) AS total FROM quiz_attempts WHERE owner = ? AND finished_at IS NOT NULL")
      .get(owner) as { total: number };
    return row.total;
  }

  answer(owner: string, id: string, questionId: string, option: OptionId) {
    const attempt = this.get(owner, id);
    const question = attempt?.questions.find(({ id }) => id === questionId);
    if (!attempt || attempt.finishedAt !== null || !question?.options.some(({ id }) => id === option)) return false;

    const { changes } = this.db.prepare(`
      UPDATE quiz_attempts SET answers = json_set(answers, ?, ?)
      WHERE owner = ? AND id = ? AND finished_at IS NULL AND deadline_at > ?
    `).run(`$."${questionId}"`, option, owner, id, Date.now());
    return changes === 1;
  }

  finish(owner: string, id: string, now = Date.now()) {
    this.db.prepare(`
      UPDATE quiz_attempts SET finished_at = min(?, deadline_at)
      WHERE owner = ? AND id = ? AND finished_at IS NULL
    `).run(now, owner, id);
  }
}
