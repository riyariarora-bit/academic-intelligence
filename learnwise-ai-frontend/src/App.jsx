import React, { useEffect, useState } from 'react';
import { login as apiLogin, register as apiRegister, startDiagnostic, submitDiagnosticAnswer, finishAttempt } from './api';
import Subjects from './Subjects.jsx';
import SubjectDetail from './SubjectDetail.jsx';
import ModuleLearning from './ModuleLearning.jsx';
import AITutor from './AITutor.jsx';
import TeacherWorkspace from './TeacherWorkspace.jsx';
import LabVerse from './LabVerse.jsx';
import { ExpansionToolkit, InnovationToolkit } from './ExpansionToolkit.jsx';
import {
  LayoutDashboard, BookOpen, MessageCircle, ClipboardCheck, Brain, Activity,
  CalendarDays, ChartNoAxesCombined, Settings, Search, Bell, ChevronDown,
  ArrowUpRight, Clock3, Flame, Target, Plus, FileText, Sparkles,
  CircleHelp, Menu, X, CheckCircle2, Play, MoreHorizontal
} from 'lucide-react';

const nav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My subjects', icon: BookOpen },
  { label: 'AI tutor', icon: MessageCircle },
  { label: 'Practice & tests', icon: ClipboardCheck },
  { label: 'Learning gaps', icon: Brain },
  { label: 'Study planner', icon: CalendarDays },
  { label: 'Progress', icon: ChartNoAxesCombined },
  { label: 'Virtual lab', icon: Activity },
  { label: 'Expansion toolkit', icon: Sparkles },
  { label: 'P2 innovation', icon: Brain },
  { label: 'Teacher workspace', icon: ClipboardCheck, teacherOnly: true },
];
const subjects = [
  { name: 'Machine Learning', code: 'CSE 305', progress: 72, color: 'violet', next: 'Unsupervised learning' },
  { name: 'Modern Cryptography', code: 'CSE 322', progress: 48, color: 'blue', next: 'Hash functions & MAC' },
  { name: 'Data Structures', code: 'CSE 201', progress: 86, color: 'mint', next: 'Graph traversal' },
];
const tasks = [
  { time: '09:00 AM', title: 'Revise: Hash functions', meta: 'Modern Cryptography · 35 min', done: true },
  { time: '11:30 AM', title: 'Practice: Graph traversal', meta: 'Data Structures · 25 min', done: false },
  { time: '04:00 PM', title: 'Review weak concepts', meta: 'Machine Learning · 30 min', done: false },
];

function DiagnosticPanel() {
  const [attempt, setAttempt] = useState(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [saving, setSaving] = useState(false);
  const [results, setResults] = useState({});
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const start = async () => {
    setError(''); setSaving(true);
    try { const data = await startDiagnostic(); setAttempt(data); setIndex(0); setSelected(''); setResults({}); setSummary(null); setStartedAt(Date.now()); }
    catch (e) { setError(e.message || 'Could not start diagnostic.'); }
    finally { setSaving(false); }
  };
  const submit = async () => {
    if (!attempt || !selected) return;
    setSaving(true); setError('');
    try {
      const q = attempt.questions[index];
      const r = await submitDiagnosticAnswer(attempt.attemptId, q.id, selected, Math.max(3, Math.round((Date.now()-startedAt)/1000)));
      setResults(old => ({ ...old, [q.id]: r }));
      setSelected(''); setStartedAt(Date.now());
      if (index + 1 < attempt.questions.length) setIndex(index + 1);
      else { const final = await finishAttempt(attempt.attemptId); setSummary(final); }
    } catch (e) { setError(e.message || 'Could not save your answer.'); }
    finally { setSaving(false); }
  };
  if (summary) return <section className="panel" style={{padding:24}}><h2>Diagnostic complete</h2><div className="stats-grid"><div className="stat-card"><span>Score</span><div className="stat-value">{summary.scorePercent}%</div></div><div className="stat-card"><span>Correct answers</span><div className="stat-value">{summary.correct}/{summary.total}</div></div><div className="stat-card"><span>Quick responses</span><div className="stat-value">{summary.tooFast}</div></div></div><h3>Competency summary</h3>{summary.competencySummary.map(x=><div className="task-row" key={x.code}><b>{x.code} · {x.name}</b><span>{x.incorrect} incorrect</span></div>)}<button className="hero-button" onClick={()=>{setAttempt(null);setSummary(null);}}>Start another diagnostic</button></section>;
  if (!attempt) return <section className="panel" style={{padding:24}}><h2>Electricity diagnostic</h2><p className="subheading">Attempt up to 40 questions across all six competencies. Answers are marked automatically.</p><button className="hero-button" onClick={start} disabled={saving}>{saving?'Preparing...':'Start 40-question diagnostic'}</button>{error&&<p role="alert" style={{color:'#b42318'}}>{error}</p>}</section>;
  const q = attempt.questions[index];
  return <section className="panel" style={{padding:24}}><div style={{display:'flex',justifyContent:'space-between',gap:12}}><div><span className="eyebrow">ELECTRICITY DIAGNOSTIC</span><h2>Question {index+1} of {attempt.questions.length}</h2></div><b>{Math.round(index/attempt.questions.length*100)}%</b></div><div className="thin-progress"><span style={{width:`${(index+1)/attempt.questions.length*100}%`}}/></div><h3 style={{marginTop:24}}>{q.prompt}</h3><div style={{display:'grid',gap:10,marginTop:18}}>{q.options.map((o,i)=><button key={i} type="button" onClick={()=>setSelected(o.value)} style={{padding:14,textAlign:'left',borderRadius:10,border:selected===o.value?'2px solid #7764d8':'1px solid #e5e1ef',background:selected===o.value?'#f5f2ff':'#fff',cursor:'pointer'}}>{o.label}</button>)}</div><button className="hero-button" onClick={submit} disabled={!selected||saving} style={{marginTop:22}}>{saving?'Saving answer...':index+1===attempt.questions.length?'Submit and finish':'Save and next'}</button>{error&&<p role="alert" style={{color:'#b42318'}}>{error}</p>}<p className="subheading" style={{marginTop:14}}>Your answer is saved on the server before moving to the next question.</p></section>;
}

function WorkspacePage({ active }) {
  const [checked, setChecked] = useState([]);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const plans = ['Revise: Hash functions · Modern Cryptography · 35 min', 'Practice: Graph traversal · Data Structures · 25 min', 'Review weak concepts · Machine Learning · 30 min'];
  const toggle = (i) => setChecked(old => old.includes(i) ? old.filter(x => x !== i) : [...old, i]);
  const heading = {
    'Practice & tests': ['Practice & tests', 'Test your understanding with subject-wise practice.'],
    'Learning gaps': ['Learning gaps', 'Identify topics that need a little more attention.'],
    'Study planner': ['Study planner', 'Plan focused study sessions and track what you finish.'],
    'Progress': ['Your progress', 'A snapshot of your learning activity and achievements.']
  }[active];
  return <div className="content workspace-content">
    <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> LEARNWISE WORKSPACE</div><h1>{heading[0]}</h1><p className="subheading">{heading[1]}</p></div></section>
    {active === 'Practice & tests' && <DiagnosticPanel />}
    {active === 'Learning gaps' && <section className="panel" style={{padding:24}}><h3>Topics to review</h3><p className="subheading">Suggested focus areas based on sample learning data.</p>{[['Graph traversal','Data Structures','Needs revision'],['Hash functions & MAC','Modern Cryptography','In progress'],['Unsupervised learning','Machine Learning','Needs practice']].map((x,i)=><div className="task-row" key={x[0]} style={{padding:'18px 0'}}><div className="task-details"><b>{x[0]}</b><small>{x[1]}</small></div><span className="task-time">{x[2]}</span><button className="text-link" onClick={()=>setChecked(old=>old.includes(i)?old.filter(v=>v!==i):[...old,i])}>{checked.includes(i)?'Added ✓':'Add to plan'}</button></div>)}</section>}
    {active === 'Study planner' && <section className="panel" style={{padding:24}}><h3>Today's study plan</h3><p className="subheading">Tick off each session as you complete it.</p>{plans.map((item,i)=><div className={`task-row ${checked.includes(i)?'task-done':''}`} key={item} style={{padding:'18px 0'}}><button className="task-check" onClick={()=>toggle(i)}>{checked.includes(i)&&<CheckCircle2 size={17}/>}</button><div className="task-details"><b>{item.split(' · ')[0]}</b><small>{item.split(' · ').slice(1).join(' · ')}</small></div><span className="task-time">{checked.includes(i)?'Completed':'Planned'}</span></div>)}<p style={{marginTop:16}}>{checked.length} of {plans.length} sessions completed</p></section>}
    {active === 'Progress' && <><section className="stats-grid"><div className="stat-card"><span>Study time</span><div className="stat-value">8.5 <small>hrs</small></div><p className="stat-note">Sample weekly total</p></div><div className="stat-card"><span>Topics mastered</span><div className="stat-value">24 <small>/ 36</small></div><p className="stat-note">Across your subjects</p></div><div className="stat-card"><span>Average score</span><div className="stat-value">78<small>%</small></div><p className="stat-note">Sample score</p></div></section><section className="panel" style={{padding:24,marginTop:20}}><h3>Subject progress</h3>{subjects.map(s=><div className="task-row" key={s.name} style={{padding:'18px 0'}}><div className="task-details"><b>{s.name}</b><small>{s.code}</small><div className="progress-line"><span style={{width:`${s.progress}%`}}/></div></div><b>{s.progress}%</b></div>)}</section></>}
  </div>;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem('ai_token'))
  );
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [signupName, setSignupName] = useState('');

  useEffect(() => {
    const handleAuthExpired = () => {
      setIsAuthenticated(false);
      setLoginPassword('');
      setLoginError('Your session expired. Please sign in again.');
    };

    window.addEventListener('learnwise-auth-expired', handleAuthExpired);
    return () => window.removeEventListener('learnwise-auth-expired', handleAuthExpired);
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await apiLogin(loginEmail.trim(), loginPassword);
      setIsAuthenticated(true);
    } catch (error) {
      setLoginError(error.message || 'Login failed. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await apiRegister({ name: signupName.trim(), email: loginEmail.trim(), password: loginPassword, role: 'student' });
      await apiLogin(loginEmail.trim(), loginPassword);
      setIsAuthenticated(true);
    } catch (error) {
      setLoginError(error.message || 'Sign up failed. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ai_token');
    localStorage.removeItem('ai_user');
    setIsAuthenticated(false);
    setLoginPassword('');
    setSelectedSubject(null);
    setSelectedModule(null);
    setActive('Overview');
  };

  const [active, setActive] = useState('Overview');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [completed, setCompleted] = useState([true]);
  const [completedModules, setCompletedModules] = useState(() => { try { return JSON.parse(localStorage.getItem('lw_completed_modules') || '{}'); } catch { return {}; } });
  useEffect(() => { localStorage.setItem('lw_completed_modules', JSON.stringify(completedModules)); }, [completedModules]);
  const toggleModuleComplete = (subjectName, moduleNumber) => {
    const key = `${subjectName}::${moduleNumber}`;
    setCompletedModules(old => ({ ...old, [key]: !old[key] }));
  };
  const [query, setQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f7f7fc', padding: 20 }}>
        <form onSubmit={isSignup ? handleSignup : handleLogin} style={{ background: '#fff', padding: 36, borderRadius: 18, width: '100%', maxWidth: 410, boxShadow: '0 12px 40px rgba(45, 35, 90, 0.12)' }}>
          <div style={{ color: '#7764d8', fontWeight: 800, fontSize: 25, marginBottom: 24 }}>learnwise<span style={{ color: '#30265f' }}>.ai</span></div>
          <h1 style={{ margin: '0 0 8px', color: '#28233f' }}>{isSignup ? 'Create your account' : 'Welcome back!'}</h1>
          <p style={{ margin: '0 0 26px', color: '#777386' }}>{isSignup ? 'Sign up to start your learning journey.' : 'Sign in to continue your learning journey.'}</p>
          {isSignup && <><label htmlFor="signup-name" style={{ display: 'block', marginBottom: 7, fontWeight: 600 }}>Full name</label><input id="signup-name" type="text" autoComplete="name" required value={signupName} onChange={e => setSignupName(e.target.value)} placeholder="Enter your name" style={{ boxSizing: 'border-box', width: '100%', padding: 13, border: '1px solid #dedbea', borderRadius: 9, marginBottom: 18 }} /></>}
          <label htmlFor="login-email" style={{ display: 'block', marginBottom: 7, fontWeight: 600 }}>Email</label>
          <input id="login-email" type="email" autoComplete="email" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="Enter your email" style={{ boxSizing: 'border-box', width: '100%', padding: 13, border: '1px solid #dedbea', borderRadius: 9, marginBottom: 18 }} />
          <label htmlFor="login-password" style={{ display: 'block', marginBottom: 7, fontWeight: 600 }}>Password</label>
          <input id="login-password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} required minLength={isSignup ? 8 : undefined} value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder={isSignup ? 'Create a password (8+ characters)' : 'Enter your password'} style={{ boxSizing: 'border-box', width: '100%', padding: 13, border: '1px solid #dedbea', borderRadius: 9, marginBottom: 16 }} />
          {loginError && <p role="alert" style={{ color: '#c62828', fontSize: 14, margin: '0 0 14px' }}>{loginError}</p>}
          <button type="submit" disabled={loginLoading} style={{ width: '100%', padding: 14, border: 0, borderRadius: 9, background: '#7764d8', color: '#fff', fontWeight: 700, cursor: loginLoading ? 'wait' : 'pointer', opacity: loginLoading ? 0.7 : 1 }}>{loginLoading ? (isSignup ? 'Creating account...' : 'Signing in...') : (isSignup ? 'Create account' : 'Sign in')}</button>
          <p style={{ textAlign: 'center', color: '#777386', fontSize: 14, margin: '20px 0 0' }}>
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <button type="button" onClick={() => { setIsSignup(!isSignup); setLoginError(''); }} style={{ border: 0, background: 'transparent', color: '#6956ca', fontWeight: 700, cursor: 'pointer', padding: 0 }}>{isSignup ? 'Sign in' : 'Sign up'}</button>
          </p>
        </form>
      </div>
    );
  }

  let currentUser = {};
  try { currentUser = JSON.parse(localStorage.getItem('ai_user') || '{}'); } catch { currentUser = {}; }
  const visibleNav = nav.filter(item => !item.teacherOnly || currentUser.role === 'teacher');

  const Sidebar = () => <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
    <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>learnwise<span className="brand-ai">.ai</span></span><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
    <div className="workspace-label">WORKSPACE</div>
    <nav>{visibleNav.map(({label, icon: Icon}) => <button key={label} className={`nav-item ${active===label?'active':''}`} onClick={()=>{setActive(label);setMobileOpen(false)}}><Icon size={18}/><span>{label}</span>{label==='Learning gaps'&&<i className="nav-dot"/>}</button>)}</nav>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Get tips to make the most of your study time.</p><button onClick={()=>setActive('AI tutor')}>Ask LearnWise <ArrowUpRight size={14}/></button></div><button className="nav-item"><Settings size={18}/><span>Settings</span></button><div className="profile"><div className="avatar">RA</div><div><b>Riya Arora</b><small>Student account</small></div><MoreHorizontal size={19} className="profile-more"/></div></div>
  </aside>;

  return <div className="app-shell">
    {mobileOpen && <div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <Sidebar/>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{active}</b></div><div className="top-actions"><label className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search anything..."/><kbd>⌘ K</kbd></label><div className="notification-wrap"><button className="icon-button" onClick={()=>setShowNotifications(!showNotifications)}><Bell size={18}/><i/></button>{showNotifications&&<div className="notification-pop"><b>You're all caught up</b><p>New study reminders will appear here.</p></div>}</div><button type="button" onClick={handleLogout} title="Log out" style={{ border: '1px solid #e5e1f0', background: '#fff', color: '#554a78', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' }}>Log out</button><div className="top-avatar">RA</div></div></header>
      {active === 'My subjects' ? (
        selectedModule ? (
          <ModuleLearning
            subject={selectedSubject}
            module={selectedModule.module}
            moduleNumber={selectedModule.moduleNumber}
            isCompleted={!!completedModules[`${selectedSubject.name}::${selectedModule.moduleNumber}`]}
            onToggleComplete={() => toggleModuleComplete(selectedSubject.name, selectedModule.moduleNumber)}
            onBack={() => setSelectedModule(null)}
          />
        ) : selectedSubject ? (
          <SubjectDetail
            subject={{ ...selectedSubject, completed: Object.keys(completedModules).filter(key => key.startsWith(`${selectedSubject.name}::`) && completedModules[key]).length }}
            completedModules={completedModules}
            onBack={() => setSelectedSubject(null)}
            onStartModule={(module, moduleNumber) => setSelectedModule({ module, moduleNumber })}
          />
        ) : (
          <Subjects onSelectSubject={setSelectedSubject} />
        )
      ) : active === 'AI tutor' ? <AITutor /> : active === 'Virtual lab' ? <LabVerse /> : active === 'Expansion toolkit' ? <ExpansionToolkit /> : active === 'P2 innovation' ? <InnovationToolkit /> : active === 'Teacher workspace' && currentUser.role === 'teacher' ? <TeacherWorkspace /> : ['Practice & tests','Learning gaps','Study planner','Progress'].includes(active) ? <WorkspacePage active={active} /> : <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR PERSONAL LEARNING SPACE</div><h1>Good morning, Riya <span className="wave">✦</span></h1><p className="subheading">Small steps every day lead to big results. Here's your learning snapshot.</p></div><button className="date-pill"><CalendarDays size={16}/> Friday, 18 December <ChevronDown size={14}/></button></section>
        <section className="hero-card"><div className="hero-glow"/><div className="hero-copy"><div className="hero-kicker"><Sparkles size={14}/> YOUR NEXT BEST STEP</div><h2>Let's make today<br/>count.</h2><p>You’re building a great learning habit. Pick up where you left off and keep your momentum going.</p><button className="hero-button" onClick={()=>setActive('Study planner')}>Continue learning <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-core"><Brain size={43}/></div><div className="float-card float-top"><span className="mini-check"><CheckCircle2 size={14}/></span><div><b>Learning streak</b><small>5 days in a row</small></div></div><div className="float-card float-bottom"><div className="mini-bars"><i/><i/><i/><i/><i/></div><div><b>You're improving</b><small>+12% this week</small></div></div><div className="sparkle s1">✦</div><div className="sparkle s2">✧</div></div><div className="hero-foot"><span><span className="live-dot"/> Your study space is ready</span><span>One focused session at a time <ArrowUpRight size={13}/></span></div></section>
        <section className="stats-grid"><div className="stat-card"><div className="stat-top"><span>Study time</span><span className="stat-icon purple"><Clock3 size={17}/></span></div><div className="stat-value">8.5 <small>hrs</small></div><div className="stat-note"><span className="positive">↑ 18%</span> vs. last week</div><div className="mini-chart"><i style={{height:'34%'}}/><i style={{height:'52%'}}/><i style={{height:'42%'}}/><i style={{height:'72%'}}/><i style={{height:'58%'}}/><i style={{height:'86%'}}/><i style={{height:'68%'}}/></div></div><div className="stat-card"><div className="stat-top"><span>Topics mastered</span><span className="stat-icon blue"><Target size={17}/></span></div><div className="stat-value">24 <small>/ 36</small></div><div className="stat-note">Across all your subjects</div><div className="thin-progress"><span style={{width:'67%'}}/></div></div><div className="stat-card"><div className="stat-top"><span>Study streak</span><span className="stat-icon orange"><Flame size={17}/></span></div><div className="stat-value">5 <small>days</small></div><div className="stat-note"><span className="positive">You're on a roll!</span></div><div className="streak-days">{['M','T','W','T','F','S','S'].map((d,i)=><span key={i} className={i<5?'streak-done':''}>{i<5?'✓':d}</span>)}</div></div><div className="stat-card"><div className="stat-top"><span>Average score</span><span className="stat-icon mint"><ChartNoAxesCombined size={17}/></span></div><div className="stat-value">78<small>%</small></div><div className="stat-note"><span className="positive">↑ 6%</span> improvement</div><div className="score-track"><span/></div></div></section>
        <div className="section-grid"><section className="panel subjects-panel"><div className="panel-heading"><div><h3>Your subjects</h3><p>Keep making progress, one topic at a time.</p></div><button className="text-link" onClick={()=>setActive('My subjects')}>View all <ArrowUpRight size={14}/></button></div><div className="subject-list">{subjects.map((s,i)=><div className="subject-row" key={s.name}><div className={`subject-icon ${s.color}`}>{i===0?'ML':i===1?'🔐':'DS'}</div><div className="subject-info"><div className="subject-title"><b>{s.name}</b><span>{s.code}</span></div><div className="progress-line"><span className={s.color} style={{width:`${s.progress}%`}}/></div><small>{s.progress}% completed <span>·</span> Next: {s.next}</small></div><button className="round-arrow" onClick={()=>setActive('My subjects')}><ArrowUpRight size={16}/></button></div>)}</div><button className="add-subject" onClick={()=>setActive('My subjects')}><Plus size={16}/> Add a subject</button></section>
        <section className="panel planner-panel"><div className="panel-heading"><div><h3>Today's plan</h3><p>Make time for what matters.</p></div><button className="more-button"><MoreHorizontal size={19}/></button></div><div className="plan-date"><b>FRI, 18 DEC</b><span>2 of 3 sessions planned</span></div><div className="task-list">{tasks.map((t,i)=><div className={`task-row ${completed.includes(i)?'task-done':''}`} key={t.title}><button className="task-check" onClick={()=>setCompleted(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])}>{completed.includes(i)&&<CheckCircle2 size={17}/>}</button><div className="task-details"><b>{t.title}</b><small>{t.meta}</small></div><span className="task-time">{t.time}</span></div>)}</div><button className="planner-link" onClick={()=>setActive('Study planner')}>Open study planner <ArrowUpRight size={14}/></button></section></div>
        <section className="bottom-grid"><div className="insight-card"><div className="insight-icon"><Brain size={19}/></div><div className="insight-content"><span className="insight-label">LEARNWISE INSIGHT</span><h3>Give graph traversal a little extra attention.</h3><p>Your recent practice suggests this topic could use another review. A quick 20-minute session may help strengthen your understanding.</p><button onClick={()=>setActive('Learning gaps')}>Review this topic <ArrowUpRight size={14}/></button></div><div className="insight-decoration">✳</div></div><div className="quick-card"><div><span className="quick-label">QUICK ACTION</span><h3>What would you like to do?</h3></div><div className="quick-actions"><button onClick={()=>setActive('AI tutor')}><span className="quick-icon q-purple"><MessageCircle size={17}/></span><span><b>Ask AI tutor</b><small>Get help with a topic</small></span><ArrowUpRight size={15}/></button><button onClick={()=>setActive('Practice & tests')}><span className="quick-icon q-blue"><ClipboardCheck size={17}/></span><span><b>Start a practice test</b><small>Test your understanding</small></span><ArrowUpRight size={15}/></button></div></div></section>
        <footer>Made for your learning journey <span>·</span> <b>LearnWise AI</b><span className="footer-right">Your progress, your pace.</span></footer>
      </div>}
    </main>
  </div>;
}

export default App;