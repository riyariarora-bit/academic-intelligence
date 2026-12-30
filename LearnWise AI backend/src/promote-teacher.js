import 'dotenv/config';
import { pool } from './db.js';
const email=(process.env.TEACHER_EMAIL||'').toLowerCase();
if(!email){console.error('Set TEACHER_EMAIL to an existing registered account.');process.exit(1);}
try{const r=await pool.query("UPDATE users SET role='teacher' WHERE lower(email)=lower($1) RETURNING id,name,email,role",[email]);if(!r.rowCount)throw new Error('No account found for that email. Register a normal account first.');console.log(`Teacher role granted to ${r.rows[0].email}.`);}catch(e){console.error(e);process.exitCode=1;}finally{await pool.end();}
