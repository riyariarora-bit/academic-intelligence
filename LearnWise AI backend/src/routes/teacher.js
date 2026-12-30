import { Router } from 'express';
import { z } from 'zod';
import { query, pool } from '../db.js';
import { requireAuth, requireRole, asyncRoute } from '../middleware.js';
const router = Router();
router.use(requireAuth, requireRole('teacher'));

router.get('/classes', asyncRoute(async (req,res) => {
  const r = await query(`SELECT c.id,c.name,c.section,c.academic_year,COUNT(cm.student_id)::int student_count
    FROM classes c LEFT JOIN class_members cm ON cm.class_id=c.id
    WHERE c.teacher_id=$1 GROUP BY c.id ORDER BY c.created_at DESC`,[req.user.id]);
  res.json(r.rows);
}));

router.post('/classes', asyncRoute(async(req,res)=>{
  const b=z.object({name:z.string().trim().min(2).max(80),section:z.string().trim().max(20).optional().default('')}).parse(req.body);
  const r=await query('INSERT INTO classes(teacher_id,name,section) VALUES($1,$2,$3) ON CONFLICT(teacher_id,name,section) DO UPDATE SET name=EXCLUDED.name RETURNING *',[req.user.id,b.name,b.section]);
  await query('INSERT INTO audit_events(actor_id,action,object_type,object_id,details) VALUES($1,$2,$3,$4,$5)',[req.user.id,'class.created','class',r.rows[0].id,JSON.stringify({name:b.name,section:b.section})]);
  res.status(201).json(r.rows[0]);
}));

// CSV columns: name,email. Existing accounts are matched by email; no passwords are imported.
router.post('/classes/:classId/import', asyncRoute(async(req,res)=>{
  const b=z.object({rows:z.array(z.object({name:z.string().trim().min(1).max(100),email:z.string().email().transform(x=>x.toLowerCase())})).min(1).max(500)}).parse(req.body);
  const owns=await query('SELECT id FROM classes WHERE id=$1 AND teacher_id=$2',[req.params.classId,req.user.id]);
  if(!owns.rowCount) return res.status(404).json({error:'Class not found'});
  const client=await pool.connect(); let added=0,missing=[];
  try { await client.query('BEGIN');
    for(const row of b.rows){
      const u=await client.query("SELECT id,role FROM users WHERE lower(email)=lower($1)",[row.email]);
      if(!u.rowCount || u.rows[0].role!=='student'){missing.push(row.email);continue;}
      await client.query('INSERT INTO class_members(class_id,student_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[req.params.classId,u.rows[0].id]); added++;
    }
    await client.query('INSERT INTO audit_events(actor_id,action,object_type,object_id,details) VALUES($1,$2,$3,$4,$5)',[req.user.id,'class.roster_imported','class',req.params.classId,JSON.stringify({added,missingCount:missing.length})]);
    await client.query('COMMIT');
  } catch(e){await client.query('ROLLBACK');throw e;} finally{client.release();}
  res.json({added,notMatched:missing});
}));

router.get('/classes/:classId/overview', asyncRoute(async(req,res)=>{
  const owns=await query('SELECT id,name,section FROM classes WHERE id=$1 AND teacher_id=$2',[req.params.classId,req.user.id]);
  if(!owns.rowCount)return res.status(404).json({error:'Class not found'});
  const students=await query(`WITH answer_stats AS (
      SELECT user_id,COUNT(*)::int answers,COUNT(*) FILTER(WHERE is_correct)::int correct
      FROM answers GROUP BY user_id
    ), attempt_stats AS (
      SELECT user_id,COUNT(*)::int attempts FROM attempts WHERE status='completed' GROUP BY user_id
    ), mastery_stats AS (
      SELECT user_id,ROUND(AVG(probability)::numeric,3) avg_mastery FROM mastery GROUP BY user_id
    )
    SELECT u.id,u.name,u.email,COALESCE(a.attempts,0)::int attempts,
      COALESCE(ans.answers,0)::int answers,COALESCE(ans.correct,0)::int correct,m.avg_mastery
    FROM class_members cm JOIN users u ON u.id=cm.student_id
    LEFT JOIN answer_stats ans ON ans.user_id=u.id
    LEFT JOIN attempt_stats a ON a.user_id=u.id
    LEFT JOIN mastery_stats m ON m.user_id=u.id
    WHERE cm.class_id=$1 ORDER BY u.name`,[req.params.classId]);
  const ideas=await query(`SELECT ans.misconception_tag code,COUNT(*)::int chances,
      COUNT(*) FILTER(WHERE ans.is_correct)::int correct,
      COUNT(DISTINCT ans.user_id)::int learners
    FROM answers ans JOIN class_members cm ON cm.student_id=ans.user_id
    WHERE cm.class_id=$1 AND ans.too_fast=false AND ans.misconception_tag IS NOT NULL
    GROUP BY ans.misconception_tag ORDER BY learners DESC,chances DESC`,[req.params.classId]);
  res.json({class:owns.rows[0],students:students.rows,misconceptions:ideas.rows.map(x=>({...x,suspected:Number(x.chances)>=2 && (Number(x.chances)-Number(x.correct))/Number(x.chances)>=0.6}))});
}));

router.get('/questions/review-queue',asyncRoute(async(_req,res)=>{
 const r=await query(`SELECT q.id,q.prompt,q.options,q.correct_answer,q.difficulty,c.code competency_code,c.name competency_name,q.review_status
 FROM questions q JOIN competencies c ON c.id=q.competency_id WHERE q.review_status='draft' ORDER BY c.sort_order,q.id`);
 res.json(r.rows);
}));
router.patch('/questions/:id/review',asyncRoute(async(req,res)=>{
 const b=z.object({decision:z.enum(['approved','rejected']),note:z.string().trim().max(500).optional().default('')}).parse(req.body);
 const r=await query(`UPDATE questions SET review_status=$1,active=$2,reviewed_by=$3,reviewed_at=NOW(),review_note=$4 WHERE id=$5 RETURNING id,review_status,active`,[b.decision,b.decision==='approved',req.user.id,b.note,req.params.id]);
 if(!r.rowCount)return res.status(404).json({error:'Question not found'});
 await query('INSERT INTO audit_events(actor_id,action,object_type,object_id,details) VALUES($1,$2,$3,$4,$5)',[req.user.id,`question.${b.decision}`,'question',req.params.id,JSON.stringify({note:b.note})]);
 res.json(r.rows[0]);
}));

router.post('/mastery/:studentId/:competencyId/override',asyncRoute(async(req,res)=>{
 const b=z.object({status:z.enum(['learning','nearly_there','mastered']),reason:z.string().trim().min(10).max(1000)}).parse(req.body);
 const member=await query(`SELECT 1 FROM class_members cm JOIN classes c ON c.id=cm.class_id WHERE cm.student_id=$1 AND c.teacher_id=$2 LIMIT 1`,[req.params.studentId,req.user.id]);
 if(!member.rowCount)return res.status(404).json({error:'Student not found in your classes'});
 const m=await query('SELECT probability FROM mastery WHERE user_id=$1 AND competency_id=$2',[req.params.studentId,req.params.competencyId]);
 const calculated=m.rowCount?Number(m.rows[0].probability):0.3;
 const r=await query(`INSERT INTO mastery_overrides(teacher_id,student_id,competency_id,calculated_probability,override_status,reason)
 VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,[req.user.id,req.params.studentId,req.params.competencyId,calculated,b.status,b.reason]);
 await query('INSERT INTO audit_events(actor_id,action,object_type,object_id,details) VALUES($1,$2,$3,$4,$5)',[req.user.id,'mastery.overridden','mastery',req.params.studentId,JSON.stringify({competencyId:req.params.competencyId,calculated,status:b.status,reason:b.reason})]);
 res.status(201).json({override:r.rows[0],calculatedProbability:calculated});
}));

router.get('/lab/notebooks',asyncRoute(async(req,res)=>{
 const r=await query(`SELECT n.*,u.name student_name FROM lab_notebooks n JOIN users u ON u.id=n.student_id
 WHERE EXISTS(SELECT 1 FROM class_members cm JOIN classes c ON c.id=cm.class_id WHERE cm.student_id=n.student_id AND c.teacher_id=$1)
 ORDER BY n.updated_at DESC`,[req.user.id]);res.json(r.rows);
}));
router.patch('/lab/notebooks/:id/review',asyncRoute(async(req,res)=>{
 const b=z.object({feedback:z.string().trim().min(3).max(2000)}).parse(req.body);
 const r=await query(`UPDATE lab_notebooks n SET status='reviewed',teacher_id=$1,teacher_feedback=$2,reviewed_at=NOW(),updated_at=NOW()
 WHERE n.id=$3 AND n.status='submitted' AND EXISTS(SELECT 1 FROM class_members cm JOIN classes c ON c.id=cm.class_id WHERE cm.student_id=n.student_id AND c.teacher_id=$1) RETURNING n.*`,[req.user.id,b.feedback,req.params.id]);
 if(!r.rowCount)return res.status(404).json({error:'Submitted notebook not found in your classes'});
 res.json(r.rows[0]);
}));
export default router;
