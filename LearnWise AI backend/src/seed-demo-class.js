import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';
const teacherEmail=(process.env.DEMO_TEACHER_EMAIL||'').toLowerCase();
if(!teacherEmail){console.error('Set DEMO_TEACHER_EMAIL to an existing teacher account before running this script.');process.exit(1);}
const client=await pool.connect();
try{
 await client.query('BEGIN');
 const teacher=await client.query("SELECT id FROM users WHERE lower(email)=lower($1) AND role='teacher'",[teacherEmail]);
 if(!teacher.rowCount)throw new Error('Teacher account not found. Create/login a teacher account using the secure admin setup instructions.');
 const c=await client.query("INSERT INTO classes(teacher_id,name,section) VALUES($1,'Demo Class','10-B') ON CONFLICT(teacher_id,name,section) DO UPDATE SET name=EXCLUDED.name RETURNING id",[teacher.rows[0].id]);
 const classId=c.rows[0].id;const hash=await bcrypt.hash('DemoStudent2027!',12);
 for(let i=1;i<=38;i++){
  const n=String(i).padStart(2,'0');const email=`learner${n}@example.test`;
  const u=await client.query(`INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'student')
    ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name RETURNING id`,[`Demo Learner ${n}`,email,hash]);
  await client.query('INSERT INTO class_members(class_id,student_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[classId,u.rows[0].id]);
 }
 await client.query('INSERT INTO audit_events(actor_id,action,object_type,object_id,details) VALUES($1,$2,$3,$4,$5)',[teacher.rows[0].id,'demo.class_seeded','class',classId,JSON.stringify({syntheticLearners:38})]);
 await client.query('COMMIT');console.log('Created Demo Class 10-B with 38 synthetic learners. Demo student password: DemoStudent2027!');
}catch(e){await client.query('ROLLBACK');console.error(e);process.exitCode=1;}finally{client.release();await pool.end();}
