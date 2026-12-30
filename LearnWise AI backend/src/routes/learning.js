import { Router } from 'express';
import { z } from 'zod';
import { query, pool } from '../db.js';
import { requireAuth, requireRole, asyncRoute } from '../middleware.js';
import { updateMastery, BKT, masteryStatus } from '../mastery.js';
const router = Router();
router.use(requireAuth);

const publicQuestion = (row) => ({
  id: row.id,
  competency_id: row.competency_id,
  prompt: row.prompt,
  options: Array.isArray(row.options) ? row.options.map(({ value, label }) => ({ value, label })) : [],
  difficulty: row.difficulty,
});

router.get('/competencies', asyncRoute(async (_req, res) => {
  const r = await query('SELECT id,code,name,description FROM competencies ORDER BY sort_order');
  res.json(r.rows);
}));

router.get('/questions', requireRole('teacher'), asyncRoute(async (_req, res) => {
  const r = await query('SELECT id,competency_id,prompt,options,difficulty,active FROM questions ORDER BY competency_id,id');
  res.json(r.rows);
}));

// A 40-item diagnostic; only question text and choices are sent to the browser.
router.post('/diagnostics/start', asyncRoute(async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const a = await client.query("INSERT INTO attempts(user_id,kind,status,started_at) VALUES($1,'diagnostic','in_progress',NOW()) RETURNING id,started_at", [req.user.id]);
    const q = await client.query('SELECT id,competency_id,prompt,options,difficulty FROM questions WHERE active=true ORDER BY random() LIMIT 40');
    if (!q.rowCount) throw new Error('No active questions are available. Run the seed script first.');
    await client.query('COMMIT');
    res.status(201).json({ attemptId: a.rows[0].id, kind: 'diagnostic', startedAt: a.rows[0].started_at, totalQuestions: q.rowCount, questions: q.rows.map(publicQuestion) });
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}));

// Targeted practice gives three questions from one competency.
router.post('/practice/start', asyncRoute(async (req, res) => {
  const body = z.object({ competencyCode: z.string().min(3).max(40) }).parse(req.body);
  const c = await query('SELECT id,code,name FROM competencies WHERE code=$1', [body.competencyCode]);
  if (!c.rowCount) return res.status(404).json({ error: 'Competency not found' });
  const q = await query('SELECT id,competency_id,prompt,options,difficulty FROM questions WHERE competency_id=$1 AND active=true ORDER BY random() LIMIT 3', [c.rows[0].id]);
  if (!q.rowCount) return res.status(404).json({ error: 'No practice questions available for this competency' });
  const a = await query("INSERT INTO attempts(user_id,kind,status,started_at) VALUES($1,'practice','in_progress',NOW()) RETURNING id,started_at", [req.user.id]);
  res.status(201).json({ attemptId: a.rows[0].id, kind: 'practice', competency: c.rows[0], totalQuestions: q.rowCount, questions: q.rows.map(publicQuestion) });
}));

router.post('/diagnostics/:attemptId/answer', asyncRoute(async (req, res) => {
  const body = z.object({ questionId: z.string().uuid(), answer: z.string().min(1).max(200), elapsedSeconds: z.number().nonnegative().max(3600).optional().default(10) }).parse(req.body);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const a = await client.query("SELECT id,kind FROM attempts WHERE id=$1 AND user_id=$2 AND status='in_progress' FOR UPDATE", [req.params.attemptId, req.user.id]);
    if (!a.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Active attempt not found' }); }
    const q = await client.query('SELECT id,competency_id,correct_answer,numeric_tolerance,options FROM questions WHERE id=$1 AND active=true', [body.questionId]);
    if (!q.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Question not found' }); }
    const question = q.rows[0];
    let correct = false;
    const expected = String(question.correct_answer);
    if (question.numeric_tolerance !== null) {
      const n = Number(body.answer);
      correct = Number.isFinite(n) && Math.abs(n - Number(expected)) <= Number(question.numeric_tolerance);
    } else correct = body.answer.trim().toLowerCase() === expected.trim().toLowerCase();
    const tooFast = body.elapsedSeconds < 3;
    const options = Array.isArray(question.options) ? question.options : [];
    const option = options.find(x => String(x.value) === body.answer);
    const tag = (!correct && option?.misconceptionTag) ? option.misconceptionTag : null;
    const priorAnswer = await client.query('SELECT id,answer,is_correct,too_fast FROM answers WHERE attempt_id=$1 AND question_id=$2', [a.rows[0].id, question.id]);
    if (priorAnswer.rowCount) {
      await client.query('COMMIT');
      return res.json({ saved: true, duplicate: true, correct: priorAnswer.rows[0].is_correct, tooFast: priorAnswer.rows[0].too_fast, feedback: 'This answer was already recorded; mastery evidence was not counted twice.' });
    }
    const saved = await client.query(`INSERT INTO answers(attempt_id,user_id,question_id,competency_id,answer,is_correct,elapsed_seconds,too_fast,misconception_tag)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`, [a.rows[0].id, req.user.id, question.id, question.competency_id, body.answer, correct, body.elapsedSeconds, tooFast, tag]);
    let updated = null;
    if (!tooFast) {
      const m = await client.query('SELECT probability,evidence_count,activity_kinds FROM mastery WHERE user_id=$1 AND competency_id=$2 FOR UPDATE', [req.user.id, question.competency_id]);
      const prior = m.rowCount ? Number(m.rows[0].probability) : BKT.prior;
      const probability = updateMastery(prior, correct);
      const evidence = (m.rowCount ? Number(m.rows[0].evidence_count) : 0) + 1;
      const kinds = [...new Set([...(m.rowCount ? m.rows[0].activity_kinds : []), a.rows[0].kind])];
      await client.query(`INSERT INTO mastery(user_id,competency_id,probability,evidence_count,activity_kinds,updated_at)
        VALUES($1,$2,$3,$4,$5,NOW()) ON CONFLICT(user_id,competency_id) DO UPDATE SET probability=EXCLUDED.probability,evidence_count=EXCLUDED.evidence_count,activity_kinds=EXCLUDED.activity_kinds,updated_at=NOW()`, [req.user.id, question.competency_id, probability, evidence, kinds]);
      updated = { probability, evidenceCount: evidence, status: masteryStatus(probability, evidence, kinds.length) };
    }
    await client.query('COMMIT');
    res.json({ saved: Boolean(saved.rowCount), correct, tooFast, feedback: correct ? 'Correct answer.' : 'Not quite. Review the explanation and try another question.', mastery: updated });
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}));

router.post('/diagnostics/:attemptId/finish', asyncRoute(async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const a = await client.query('SELECT id,kind,status FROM attempts WHERE id=$1 AND user_id=$2 FOR UPDATE', [req.params.attemptId, req.user.id]);
    if (!a.rowCount) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Attempt not found' }); }
    const stats = await client.query('SELECT COUNT(*)::int total,COUNT(*) FILTER(WHERE is_correct)::int correct,COUNT(*) FILTER(WHERE too_fast)::int too_fast FROM answers WHERE attempt_id=$1', [req.params.attemptId]);
    if (a.rows[0].status === 'in_progress') await client.query("UPDATE attempts SET status='completed',completed_at=NOW() WHERE id=$1", [req.params.attemptId]);
    const gaps = await client.query(`SELECT c.code,c.name,COUNT(*) FILTER(WHERE a.is_correct=false)::int incorrect
      FROM answers a JOIN competencies c ON c.id=a.competency_id WHERE a.attempt_id=$1 GROUP BY c.code,c.name ORDER BY incorrect DESC`, [req.params.attemptId]);
    await client.query('COMMIT');
    const s = stats.rows[0];
    res.json({ attemptId: req.params.attemptId, kind: a.rows[0].kind, status: 'completed', total: s.total, correct: s.correct, scorePercent: s.total ? Math.round(s.correct / s.total * 100) : 0, tooFast: s.too_fast, competencySummary: gaps.rows });
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}));

router.get('/mastery', asyncRoute(async (req, res) => {
  const r = await query(`SELECT c.code,c.name,COALESCE(m.probability,0.30) probability,COALESCE(m.evidence_count,0) evidence_count,COALESCE(array_length(m.activity_kinds,1),0) activity_kinds,ov.override_status,ov.reason override_reason FROM competencies c LEFT JOIN mastery m ON m.competency_id=c.id AND m.user_id=$1 LEFT JOIN LATERAL (SELECT override_status,reason FROM mastery_overrides WHERE student_id=$1 AND competency_id=c.id ORDER BY created_at DESC LIMIT 1) ov ON TRUE ORDER BY c.sort_order`, [req.user.id]);
  res.json(r.rows.map(x => ({ ...x, calculatedStatus: masteryStatus(Number(x.probability), Number(x.evidence_count), Number(x.activity_kinds)), status: x.override_status || masteryStatus(Number(x.probability), Number(x.evidence_count), Number(x.activity_kinds)) })));
}));

router.get('/misconceptions', asyncRoute(async (req, res) => {
  const r = await query('SELECT misconception_tag,COUNT(*) chances,SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) correct_count FROM answers WHERE user_id=$1 AND too_fast=false AND misconception_tag IS NOT NULL GROUP BY misconception_tag ORDER BY COUNT(*) DESC', [req.user.id]);
  res.json(r.rows.map(x => ({ ...x, ratio: Number(x.chances) ? (Number(x.chances) - Number(x.correct_count)) / Number(x.chances) : 0, status: Number(x.chances) >= 2 && (Number(x.chances)-Number(x.correct_count))/Number(x.chances) >= 0.6 ? 'suspected' : 'insufficient_evidence' })));
}));

router.post('/practice/assign', requireRole('teacher'), asyncRoute(async (req, res) => {
  const body = z.object({ studentId: z.string().uuid(), competencyId: z.string().uuid(), questionIds: z.array(z.string().uuid()).min(1).max(3) }).parse(req.body);
  const r = await query('INSERT INTO practice_assignments(teacher_id,student_id,competency_id,question_ids) VALUES($1,$2,$3,$4) RETURNING *', [req.user.id, body.studentId, body.competencyId, body.questionIds]);
  res.status(201).json(r.rows[0]);
}));

router.post('/lab/ohms-law', asyncRoute(async (req, res) => {
  const body = z.object({ voltage: z.number().positive().max(6), current: z.number().positive().max(10) }).parse(req.body);
  const resistance = Number((body.voltage / body.current).toFixed(2));
  const r = await query('INSERT INTO lab_readings(user_id,voltage,current,resistance) VALUES($1,$2,$3,$4) RETURNING id,voltage,current,resistance,created_at', [req.user.id, body.voltage, body.current, resistance]);
  res.status(201).json(r.rows[0]);
}));

router.get('/lab/ohms-law', asyncRoute(async (req, res) => {
  const r = await query('SELECT id,voltage,current,resistance,created_at FROM lab_readings WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50', [req.user.id]);
  res.json(r.rows);
}));


// Learner-owned LabVerse notebook. Readings are calculated and stored by the server.
router.post('/lab/notebooks', asyncRoute(async (req,res)=>{
  const body=z.object({hypothesis:z.string().max(2000).optional().default(''),conclusion:z.string().max(4000).optional().default('')}).parse(req.body);
  const r=await query(`INSERT INTO lab_notebooks(student_id,hypothesis,conclusion) VALUES($1,$2,$3)
    RETURNING id,title,hypothesis,conclusion,status,created_at,updated_at`,[req.user.id,body.hypothesis,body.conclusion]);
  res.status(201).json(r.rows[0]);
}));
router.get('/lab/notebooks', asyncRoute(async(req,res)=>{
  const r=await query(`SELECT id,title,hypothesis,conclusion,status,teacher_feedback,submitted_at,reviewed_at,created_at,updated_at
    FROM lab_notebooks WHERE student_id=$1 ORDER BY updated_at DESC`,[req.user.id]);
  res.json(r.rows);
}));
router.patch('/lab/notebooks/:id', asyncRoute(async(req,res)=>{
  const body=z.object({hypothesis:z.string().max(2000).optional(),conclusion:z.string().max(4000).optional()}).refine(x=>x.hypothesis!==undefined||x.conclusion!==undefined).parse(req.body);
  const r=await query(`UPDATE lab_notebooks SET hypothesis=COALESCE($1,hypothesis),conclusion=COALESCE($2,conclusion),updated_at=NOW()
    WHERE id=$3 AND student_id=$4 AND status='draft' RETURNING id,title,hypothesis,conclusion,status,updated_at`,[body.hypothesis??null,body.conclusion??null,req.params.id,req.user.id]);
  if(!r.rowCount)return res.status(404).json({error:'Editable notebook not found'});
  res.json(r.rows[0]);
}));
router.post('/lab/notebooks/:id/submit', asyncRoute(async(req,res)=>{
  const r=await query(`UPDATE lab_notebooks SET status='submitted',submitted_at=NOW(),updated_at=NOW()
    WHERE id=$1 AND student_id=$2 AND status='draft' AND length(trim(hypothesis))>0 AND length(trim(conclusion))>0
    RETURNING id,status,submitted_at`,[req.params.id,req.user.id]);
  if(!r.rowCount)return res.status(422).json({error:'Add a hypothesis and conclusion before submitting.'});
  res.json(r.rows[0]);
}));

router.post('/lesson-plans', requireRole('teacher'), asyncRoute(async (req, res) => {
  const body = z.object({ topic: z.string().min(3).max(160), durationMinutes: z.number().int().min(20).max(120), learningObjectives: z.array(z.string().min(3)).min(1).max(8), sourceNotes: z.array(z.string().max(500)).max(10).default([]) }).parse(req.body);
  const starter = Math.round(body.durationMinutes * .15), teaching = Math.round(body.durationMinutes * .4), practice = Math.round(body.durationMinutes * .3);
  const plan = { title: `Lesson plan: ${body.topic}`, durationMinutes: body.durationMinutes, sections: [{ title: 'Starter and prior knowledge', minutes: starter }, { title: 'Concept explanation and worked example', minutes: teaching }, { title: 'Guided practice', minutes: practice }, { title: 'Exit check', minutes: body.durationMinutes - starter - teaching - practice }], objectives: body.learningObjectives, sourceNotes: body.sourceNotes, generatedBy: 'deterministic-demo-template', status: 'pending_teacher_approval', notice: 'Template draft: teacher must verify against approved learning sources before use.' };
  const r = await query("INSERT INTO lesson_plans(teacher_id,topic,plan,status) VALUES($1,$2,$3,'pending_teacher_approval') RETURNING id,topic,plan,status", [req.user.id, body.topic, plan]);
  res.status(201).json(r.rows[0]);
}));
router.get('/lesson-plans', requireRole('teacher'), asyncRoute(async (req, res) => { const r = await query('SELECT id,topic,plan,status,created_at,approved_at FROM lesson_plans WHERE teacher_id=$1 ORDER BY created_at DESC', [req.user.id]); res.json(r.rows); }));
router.patch('/lesson-plans/:id/approve', requireRole('teacher'), asyncRoute(async (req, res) => {
  const r = await query("UPDATE lesson_plans SET status='approved',approved_at=NOW() WHERE id=$1 AND teacher_id=$2 AND status='pending_teacher_approval' RETURNING id,topic,plan,status", [req.params.id, req.user.id]);
  if (!r.rowCount) return res.status(404).json({ error: 'Pending lesson plan not found' });
  res.json(r.rows[0]);
}));
export default router;
