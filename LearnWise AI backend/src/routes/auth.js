import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { query } from '../db.js';
import { asyncRoute } from '../middleware.js';
const router = Router();
const schema = z.object({ email:z.string().email(), password:z.string().min(8), name:z.string().min(2).max(100) });
router.post('/register', asyncRoute(async (req,res) => {
  const data = schema.parse(req.body); const hash = await bcrypt.hash(data.password, 12);
  const result = await query('INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role', [data.name,data.email.toLowerCase(),hash,'student']);
  res.status(201).json({ user: result.rows[0] });
}));
router.post('/login', asyncRoute(async (req,res) => {
  const data = z.object({email:z.string().email(),password:z.string().min(1)}).parse(req.body);
  const result = await query('SELECT * FROM users WHERE email=$1', [data.email.toLowerCase()]); const user = result.rows[0];
  if (!user || !(await bcrypt.compare(data.password,user.password_hash))) return res.status(401).json({error:'Invalid email or password'});
  const token = jwt.sign({id:user.id,role:user.role,name:user.name},process.env.JWT_SECRET,{expiresIn:'12h'});
  res.json({token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
}));
export default router;
