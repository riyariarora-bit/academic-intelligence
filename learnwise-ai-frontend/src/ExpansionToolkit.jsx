import React, { useMemo, useState } from 'react';
import { Award, Beaker, BriefcaseBusiness, Languages, LineChart, ClipboardList, GraduationCap, Download, Sparkles, Mic } from 'lucide-react';

const translations = {
  English: {
    title: 'P1 expansion toolkit',
    subtitle: 'Short answers, assessment blueprints, practical work, vocational evidence and multilingual learning.',
  },
  Hindi: {
    title: 'P1 विस्तार टूलकिट',
    subtitle: 'संक्षिप्त उत्तर, परीक्षा ब्लूप्रिंट, प्रयोग, व्यावसायिक प्रमाण और बहुभाषी सीखना।',
  },
  Marathi: {
    title: 'P1 विस्तार साधने',
    subtitle: 'लघु उत्तरे, मूल्यांकन आराखडे, प्रयोग, व्यावसायिक पुरावे आणि बहुभाषिक अध्ययन.',
  },
};

function LanguageSwitcher({ language, setLanguage }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
      <Languages size={16} />
      <select value={language} onChange={e => setLanguage(e.target.value)} style={{ padding: 9, borderRadius: 8, border: '1px solid #ddd' }}>
        <option>English</option><option>Hindi</option><option>Marathi</option>
      </select>
    </label>
  );
}

export function ExpansionToolkit() {
  const [language, setLanguage] = useState('English');
  const [tab, setTab] = useState('short');
  const [answer, setAnswer] = useState('');
  const [selectedBlueprint, setSelectedBlueprint] = useState('Electricity');
  const [evidence, setEvidence] = useState({});
  const copy = translations[language];

  const tabs = [
    ['short', 'Short answers'],
    ['blueprint', 'Blueprint builder'],
    ['chemistry', 'Chemistry labs'],
    ['vocational', 'Vocational rubric'],
    ['career', 'Career explorer'],
    ['analysis', 'Item analysis'],
    ['report', 'Progress card'],
  ];

  return (
    <div className="content workspace-content">
      <section className="welcome-row">
        <div><div className="eyebrow">P1 · EXPANSION</div><h1>{copy.title}</h1><p className="subheading">{copy.subtitle}</p></div>
        <LanguageSwitcher language={language} setLanguage={setLanguage} />
      </section>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 16 }}>
        {tabs.map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={tab === id ? 'hero-button' : 'text-link'} style={{ whiteSpace: 'nowrap', padding: '10px 12px' }}>{label}</button>
        ))}
      </div>

      {tab === 'short' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3>Short-answer practice · 3 marks</h3>
          <p className="subheading">State Ohm's law and explain why the current doubles if voltage doubles while resistance stays constant.</p>
          <textarea value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Write your answer..." style={{ width: '100%', minHeight: 130, marginTop: 16, padding: 12, borderRadius: 9, border: '1px solid #ddd' }} />
          <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            <button className="hero-button" disabled={!answer.trim()} onClick={() => setAnswer(answer.trim() + '\n\nSuggested mark 1: At constant temperature, V = IR. (1 mark)\nSuggested mark 2: I is directly proportional to V. (1 mark)\nSuggested mark 3: With R fixed, doubling V doubles I. (1 mark)')}>Add suggested marking</button>
            <button className="text-link" onClick={() => setAnswer('')}>Clear</button>
          </div>
        </section>
      )}

      {tab === 'blueprint' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3>Assessment blueprint builder</h3>
          <label>Subject
            <select value={selectedBlueprint} onChange={e => setSelectedBlueprint(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 7, padding: 11, borderRadius: 8, border: '1px solid #ddd' }}>
              <option>Electricity</option><option>Chemistry</option><option>Vocational skills</option>
            </select>
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginTop: 16 }}>
            {[['Remember', '20%', '4 questions'], ['Apply', '50%', '10 questions'], ['Analyze', '30%', '6 questions']].map(([level, weight, count]) =>
              <article key={level} style={{ border: '1px solid #eee', borderRadius: 10, padding: 14 }}><b>{level}</b><h2>{weight}</h2><p className="subheading">{count}</p></article>)}
          </div>
          <p style={{ marginTop: 14 }}><b>{selectedBlueprint}</b> blueprint: 20 marks MCQ, 30 marks short answers, 50 marks practical/application.</p>
        </section>
      )}

      {tab === 'chemistry' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3><Beaker size={17} /> Two safe chemistry simulations</h3>
          <div className="section-grid" style={{ marginTop: 16 }}>
            {[
              ['Reaction rate', 'Change temperature and observe how particle collisions affect rate.', 'Temperature', '20°C', '80°C'],
              ['Neutralisation', 'Add base to acid and observe the pH move toward 7.', 'Volume', '10 mL', '50 mL'],
            ].map(([title, desc, control, low, high]) =>
              <article key={title} style={{ border: '1px solid #eee', borderRadius: 12, padding: 16 }}>
                <b>{title}</b><p className="subheading" style={{ margin: '8px 0' }}>{desc}</p>
                <label>{control}</label><input type="range" min="0" max="100" defaultValue="50" style={{ width: '100%', margin: '10px 0' }} />
                <small>{low} — {high}</small>
              </article>)}
          </div>
        </section>
      )}

      {tab === 'vocational' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3>Vocational practical evidence</h3>
          {['Safety preparation', 'Tool selection', 'Task execution', 'Quality check'].map((criterion, index) =>
            <div key={criterion} className="task-row">
              <b style={{ flex: 1 }}>{criterion}</b>
              {[1, 2, 3, 4].map(level => (
                <button key={level} type="button" onClick={() => setEvidence(old => ({ ...old, [criterion]: level }))} className={evidence[criterion] === level ? 'hero-button' : 'text-link'} style={{ width: 34, justifyContent: 'center' }}>{level}</button>
              ))}
            </div>)}
          <p className="subheading" style={{ marginTop: 12 }}>Attach workplace evidence: photograph, observation note or assessor statement.</p>
        </section>
      )}

      {tab === 'career' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3><BriefcaseBusiness size={17} /> Career exploration</h3>
          <div className="subject-cards" style={{ marginTop: 16 }}>
            {[
              ['Electrical technician', 'Circuit testing · apprenticeships', 'Electricity'],
              ['Chemical laboratory assistant', 'Safe experiments · quality control', 'Chemistry'],
              ['Renewable energy technician', 'Solar and battery systems', 'STEM'],
            ].map(([career, skills, subject]) => (
              <article className="subject-card" key={career}><div className="subject-code">{subject}</div><h3>{career}</h3><p>{skills}</p><button className="text-link">Explore pathway</button></article>
            ))}
          </div>
        </section>
      )}

      {tab === 'analysis' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3><LineChart size={17} /> Item analysis</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
            <thead><tr>{['Question', 'Attempts', 'Success', 'Discrimination'].map(x => <th key={x} style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #eee' }}>{x}</th>)}</tr></thead>
            <tbody>
              {[['Q12 · Ohm’s law', 86, '68%', '0.42'], ['Q18 · Series circuit', 84, '51%', '0.38'], ['Q31 · Electrical power', 79, '44%', '0.31']].map(row => (
                <tr key={row[0]}>{row.map((value, index) => <td key={index} style={{ padding: 10, borderBottom: '1px solid #f1eff6' }}>{value}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'report' && (
        <section className="panel" style={{ padding: 24 }}>
          <h3><Award size={17} /> Learner progress card</h3>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
            {[['Overall mastery', '72%'], ['Competencies improved', '4'], ['Evidence records', '18']].map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><div className="stat-value">{value}</div></article>)}
          </div>
          <p><b>Next recommendation:</b> revise series/parallel circuits, then complete one targeted practice set.</p>
          <button className="hero-button" onClick={() => window.print()}>Print / save progress card</button>
        </section>
      )}
    </div>
  );
}

export function InnovationToolkit() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answer, setAnswer] = useState('');
  const [level, setLevel] = useState('medium');
  const questions = [
    { q: 'What happens to current if voltage doubles and resistance stays constant?', a: 'doubles', level: 'easy' },
    { q: 'Two 6 ohm resistors are connected in parallel. Their equivalent resistance is?', a: '3', level: 'medium' },
    { q: 'Explain one advantage of writing an experimental conclusion in terms of evidence.', a: 'evidence', level: 'hard' },
  ];
  const current = questions[questionIndex];
  const submit = () => {
    if (answer.toLowerCase().includes(current.a)) {
      setCorrect(count => count + 1);
      setLevel(old => old === 'easy' ? 'medium' : 'hard');
    } else {
      setLevel(old => old === 'hard' ? 'medium' : 'easy');
    }
    setAnswer('');
    setQuestionIndex(index => (index + 1) % questions.length);
  };
  const cardText = useMemo(() => `LearnWise offline study pack\n- 40-question assessment practice\n- 2 chemistry simulations\n- Series/parallel circuit review\n- Progress: ${correct}/3`, [correct]);

  return (
    <div className="content workspace-content">
      <section className="welcome-row"><div><div className="eyebrow">P2 · INNOVATION</div><h1>Adaptive and community learning</h1><p className="subheading">Optional pilot features for adaptive practice, spoken answers, learner experiments and offline learning.</p></div></section>
      <div className="section-grid">
        <section className="panel" style={{ padding: 24 }}>
          <h3><Sparkles size={17} /> Adaptive test preview</h3>
          <p className="subheading">Current level: <b>{level}</b></p>
          <h3 style={{ marginTop: 18 }}>{current.q}</h3>
          <input value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Type or speak your answer" style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #ddd', marginTop: 8 }} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="hero-button" onClick={submit}>Submit adaptive answer</button>
            <button className="text-link"><Mic size={15} /> Voice (pilot)</button>
          </div>
          <p className="subheading" style={{ marginTop: 12 }}>Adaptive difficulty adjusts from the previous response.</p>
        </section>
        <section className="panel" style={{ padding: 24 }}>
          <h3><Download size={17} /> Offline learning pack</h3>
          <p className="subheading">Download a lightweight text summary for low-connectivity study.</p>
          <textarea readOnly value={cardText} style={{ width: '100%', minHeight: 150, marginTop: 12, padding: 12, borderRadius: 8, border: '1px solid #ddd' }} />
          <button className="hero-button" style={{ marginTop: 12 }} onClick={() => {
            const blob = new Blob([cardText], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url; link.download = 'learnwise-offline-pack.txt'; link.click();
            URL.revokeObjectURL(url);
          }}><Download size={15} /> Download text pack</button>
        </section>
      </div>
      <section className="panel" style={{ padding: 24, marginTop: 16 }}>
        <h3>Learner-designed experiment idea</h3>
        <p className="subheading">Design a fair test: keep resistance constant, change voltage, measure current, and repeat every result three times.</p>
        <textarea placeholder="Write your independent variable, dependent variable, controls and safety plan..." style={{ width: '100%', minHeight: 110, marginTop: 12, padding: 12, borderRadius: 8, border: '1px solid #ddd' }} />
      </section>
    </div>
  );
}
