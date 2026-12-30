-- Safe, additive migration for the P0 assessment workflow.
-- Run once in the Supabase SQL editor. Existing learner data is preserved.
CREATE UNIQUE INDEX IF NOT EXISTS answers_attempt_question_unique
  ON answers(attempt_id, question_id);
CREATE INDEX IF NOT EXISTS answers_user_competency_recent_idx
  ON answers(user_id, competency_id, created_at DESC);
CREATE INDEX IF NOT EXISTS questions_competency_active_idx
  ON questions(competency_id, active);
CREATE INDEX IF NOT EXISTS attempts_user_started_idx
  ON attempts(user_id, started_at DESC);
