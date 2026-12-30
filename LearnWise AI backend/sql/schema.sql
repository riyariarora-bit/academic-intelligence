CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('student','teacher')), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS competencies (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 description TEXT NOT NULL, sort_order INT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS questions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), competency_id UUID NOT NULL REFERENCES competencies(id),
 prompt TEXT NOT NULL, options JSONB NOT NULL, correct_answer TEXT NOT NULL,
 numeric_tolerance NUMERIC(10,4), difficulty TEXT NOT NULL CHECK(difficulty IN ('easy','medium','hard')),
 misconception_tags TEXT[] NOT NULL DEFAULT '{}', active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS attempts (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id), kind TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'in_progress', started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), completed_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS answers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), attempt_id UUID NOT NULL REFERENCES attempts(id), user_id UUID NOT NULL REFERENCES users(id),
 question_id UUID NOT NULL REFERENCES questions(id), competency_id UUID NOT NULL REFERENCES competencies(id), answer TEXT NOT NULL,
 is_correct BOOLEAN NOT NULL, elapsed_seconds NUMERIC(8,2) NOT NULL, too_fast BOOLEAN NOT NULL DEFAULT FALSE,
 misconception_tag TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS mastery (
 user_id UUID NOT NULL REFERENCES users(id), competency_id UUID NOT NULL REFERENCES competencies(id),
 probability NUMERIC(5,3) NOT NULL DEFAULT 0.300 CHECK(probability BETWEEN 0 AND 1), evidence_count INT NOT NULL DEFAULT 0,
 activity_kinds TEXT[] NOT NULL DEFAULT '{}', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 PRIMARY KEY(user_id,competency_id)
);
CREATE TABLE IF NOT EXISTS practice_assignments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), teacher_id UUID NOT NULL REFERENCES users(id), student_id UUID NOT NULL REFERENCES users(id),
 competency_id UUID NOT NULL REFERENCES competencies(id), question_ids UUID[] NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS lab_readings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id), voltage NUMERIC(10,3) NOT NULL,
 current NUMERIC(10,4) NOT NULL, resistance NUMERIC(10,2) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS lesson_plans (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), teacher_id UUID NOT NULL REFERENCES users(id), topic TEXT NOT NULL,
 plan JSONB NOT NULL, status TEXT NOT NULL DEFAULT 'pending_teacher_approval', approved_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
