import React, { useMemo, useState } from 'react';
import {
  ArrowLeft, BookOpen, FileText, Sparkles, ClipboardCheck,
  CheckCircle2, Send, ChevronDown, ChevronUp, LoaderCircle, Trophy
} from 'lucide-react';
import { startPractice, submitDiagnosticAnswer, finishAttempt } from './api';

const CONTENT = {
  'Electric charge and current': [
    { title: 'Electric charge', explanation: 'Electric charge is a fundamental property of matter. There are two types: positive and negative. Like charges repel; unlike charges attract. Charge is represented by Q and measured in coulombs (C).', formula: 'Q = n × e; e = 1.602 × 10⁻¹⁹ C', example: 'An object with an excess of electrons has a net negative charge.' },
    { title: 'Electric current', explanation: 'Electric current is the rate of flow of electric charge through a cross-section of a conductor. In a metal, electrons drift opposite to conventional current.', formula: 'I = Q / t  (ampere = coulomb/second)', example: 'If 12 C passes a point in 3 s, I = 12/3 = 4 A.' },
    { title: 'Direction and measurement', explanation: 'Conventional current is defined in the direction positive charge would move. An ammeter measures current and is connected in series so the same current passes through it.', formula: '1 A = 1 C s⁻¹', example: 'A 0.5 A reading means half a coulomb of charge passes each second.' },
    { title: 'Conductors and circuits', explanation: 'A steady current needs a closed conducting path and an energy source that maintains potential difference. Metals conduct because they contain mobile electrons.', example: 'Opening a switch breaks the circuit and stops the steady current.' },
  ],
  'Potential difference and voltage': [
    { title: 'Meaning of potential difference', explanation: 'Potential difference between two points is the energy transferred per unit charge as charge moves between those points. It describes how much energy each coulomb gains or loses.', formula: 'V = W / Q', example: 'A 6 V battery transfers 6 J of energy to each coulomb passing through it.' },
    { title: 'Voltage and energy', explanation: 'Voltage is measured in volts (V). One volt equals one joule per coulomb. A cell or battery supplies energy to charges and maintains a potential difference.', formula: '1 V = 1 J/C', example: 'If 20 J is transferred to 4 C, V = 20/4 = 5 V.' },
    { title: 'Measuring voltage', explanation: 'A voltmeter measures the potential difference between two points. It is connected in parallel with the component. An ideal voltmeter has very high resistance.', example: 'To measure a lamp voltage, connect the voltmeter probes across the two lamp terminals.' },
    { title: 'Cells in circuits', explanation: 'Cells convert stored chemical energy into electrical energy. The voltage rating indicates energy supplied per unit charge; real cells may have internal resistance.', example: 'Two 1.5 V cells connected in series with the same orientation provide about 3.0 V.' },
  ],
  'Resistance': [
    { title: 'What is resistance?', explanation: 'Resistance describes how strongly a component opposes electric current. It is measured in ohms (Ω). For an ohmic component at constant temperature, resistance is the ratio of voltage to current.', formula: 'R = V / I', example: 'A component with 10 V across it and 2 A through it has R = 5 Ω.' },
    { title: 'Factors affecting resistance', explanation: 'For a uniform wire, resistance increases with length and decreases with cross-sectional area. The material also matters through its resistivity.', formula: 'R = ρL / A', example: 'A wire twice as long, with all else unchanged, has twice the resistance.' },
    { title: 'Temperature and materials', explanation: 'For most metallic conductors, resistance increases as temperature rises because lattice vibrations impede electron drift. Some materials behave differently.', example: 'A filament lamp has a much higher resistance when hot than when cold.' },
    { title: 'Resistors in circuits', explanation: 'A resistor is used to limit current, divide voltage or dissipate electrical energy as heat. Its rating and power limit must not be exceeded.', formula: 'P = I²R = V²/R', example: 'A series resistor can limit current through an LED.' },
  ],
  'Ohm’s law': [
    { title: 'Statement of Ohm’s law', explanation: 'For an ohmic conductor whose physical conditions, especially temperature, remain constant, current is directly proportional to potential difference.', formula: 'V = IR', example: 'A 4 Ω resistor carrying 3 A has V = 3 × 4 = 12 V.' },
    { title: 'Rearranging the equation', explanation: 'Use the same relationship to find any one of voltage, current or resistance. Keep units consistent before substituting values.', formula: 'V = IR; I = V/R; R = V/I', example: 'A 12 V supply across 6 Ω gives I = 12/6 = 2 A.' },
    { title: 'V-I characteristic', explanation: 'For an ohmic resistor, a graph of voltage against current is a straight line through the origin. Its gradient is resistance when V is on the vertical axis.', formula: 'Gradient of V-I graph = ΔV/ΔI = R', example: 'If voltage rises from 2 V to 6 V while current rises from 0.5 A to 1.5 A, R = 4/1 = 4 Ω.' },
    { title: 'Limits of the law', explanation: 'The simple proportional relationship does not apply when temperature or physical conditions change, or to non-ohmic components such as diodes and filament lamps over their full range.', example: 'A diode has a non-linear V-I curve, so its resistance is not constant.' },
  ],
  'Series and parallel circuits': [
    { title: 'Series circuits', explanation: 'Components in series share one path. The current is the same through every component, while supply voltage is shared. Equivalent resistance is the sum.', formula: 'Rₜ = R₁ + R₂ + …', example: 'Two 3 Ω resistors in series give 6 Ω.' },
    { title: 'Parallel circuits', explanation: 'Components in parallel share the same two connection points. Voltage is the same across each branch; total current is the sum of branch currents.', formula: '1/Rₜ = 1/R₁ + 1/R₂ + …', example: 'Two 6 Ω resistors in parallel give 3 Ω.' },
    { title: 'Comparing the arrangements', explanation: 'Adding a resistor in series increases total resistance. Adding another branch in parallel decreases equivalent resistance and provides an additional path for current.', example: 'Household appliances are connected in parallel so each receives the supply voltage and can work independently.' },
    { title: 'Faults and circuit behaviour', explanation: 'An open circuit interrupts a path. In a simple series string, one broken component stops current everywhere. In a parallel circuit, another intact branch can continue working.', example: 'If one parallel lamp fails open, the other lamp can remain lit.' },
  ],
  'Electrical power and energy': [
    { title: 'Electrical power', explanation: 'Power is the rate at which electrical energy is transferred or converted. It is measured in watts (W), where one watt is one joule per second.', formula: 'P = E/t = VI', example: 'A 12 V device drawing 2 A uses power P = 24 W.' },
    { title: 'Alternative power equations', explanation: 'Combining P = VI with Ohm’s law gives useful equations for resistive components. Choose the form that matches the known quantities.', formula: 'P = VI = I²R = V²/R', example: 'A 5 Ω resistor carrying 2 A dissipates P = 2² × 5 = 20 W.' },
    { title: 'Electrical energy', explanation: 'Energy transferred is power multiplied by time. In SI units, energy is measured in joules. Electricity bills commonly use kilowatt-hours.', formula: 'E = P × t; 1 kWh = 3.6 × 10⁶ J', example: 'A 100 W lamp used for 2 hours consumes 0.2 kWh.' },
    { title: 'Electricity cost and safe ratings', explanation: 'Energy cost is energy used in kWh multiplied by the tariff per kWh. Appliances should be operated within their voltage and power ratings.', example: 'A 2 kWh use at ₹8 per kWh costs ₹16.' },
  ],
};

export default function ModuleLearning({ subject, module, moduleNumber, isCompleted = false, onToggleComplete, onBack }) {
  const [expandedTopic, setExpandedTopic] = useState(0);
  const [question, setQuestion] = useState('');
  const [tutorMessage, setTutorMessage] = useState('');
  const [practice, setPractice] = useState(null);
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const [practiceResult, setPracticeResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const topics = useMemo(() => CONTENT[module] || CONTENT['Electric charge and current'], [module]);
  const competencyCode = `ELEC-${String(moduleNumber).padStart(2, '0')}`;

  const askTutor = () => {
    const q = question.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    let answer = `Start with this module's key relationship: ${topics[0].formula || 'identify the known quantities and the relevant circuit rule'}. ${topics[0].explanation}`;
    if (lower.includes('example') || lower.includes('solve')) answer += ` Worked example: ${topics[0].example}`;
    setTutorMessage(`Study helper (demo response): ${answer}`);
  };

  const beginPractice = async () => {
    setBusy(true); setError(''); setPracticeResult(null); setAnswers({}); setFeedback({});
    try {
      const data = await startPractice(competencyCode);
      setPractice(data);
    } catch (e) { setError(e.message || 'Could not start practice.'); }
    finally { setBusy(false); }
  };

  const chooseAnswer = async (q, value, index) => {
    if (feedback[q.id]) return;
    setAnswers(old => ({ ...old, [q.id]: value }));
    setBusy(true); setError('');
    try {
      const result = await submitDiagnosticAnswer(practice.attemptId, q.id, value, 12);
      setFeedback(old => ({ ...old, [q.id]: result }));
    } catch (e) { setError(e.message || 'Could not save answer.'); }
    finally { setBusy(false); }
  };

  const finishPractice = async () => {
    setBusy(true); setError('');
    try { setPracticeResult(await finishAttempt(practice.attemptId)); }
    catch (e) { setError(e.message || 'Could not finish practice.'); }
    finally { setBusy(false); }
  };

  return <div className="content learning-page">
    <button className="back-btn" onClick={onBack}><ArrowLeft size={16}/> Back to {subject.name}</button>
    <div className="eyebrow">MODULE {moduleNumber} · YOUR LEARNING SPACE</div>
    <div className="learning-title-row"><div><h1>{module}</h1><p>{subject.name} · Study at your own pace</p></div><div className="detail-icon"><BookOpen size={28}/></div></div>
    <div className="learning-layout">
      <div className="learning-main">
        <section className="learning-card">
          <div className="learning-card-heading"><span className="learning-icon"><BookOpen size={18}/></span><div><h2>Topics in this module</h2><p>Open each topic for explanations, formulas and examples.</p></div></div>
          <div className="topic-list">{topics.map((topic, i) => <div className="topic-row" key={topic.title}>
            <button type="button" onClick={() => setExpandedTopic(expandedTopic === i ? -1 : i)} style={{ width:'100%',display:'flex',alignItems:'center',gap:12,border:0,background:'transparent',textAlign:'left',cursor:'pointer',padding:0,color:'inherit' }}>
              <span>{i+1}</span><p style={{flex:1}}>{topic.title}</p>{expandedTopic === i ? <ChevronUp size={17}/> : <ChevronDown size={17}/>}
            </button>
            {expandedTopic === i && <div style={{padding:'14px 12px 12px 42px',lineHeight:1.7}}><p>{topic.explanation}</p>{topic.formula && <p style={{marginTop:12,fontWeight:700,padding:12,background:'#f4f0ff',borderRadius:8}}>{topic.formula}</p>}<p style={{marginTop:12}}><strong>Example:</strong> {topic.example}</p></div>}
          </div>)}</div>
        </section>
        <section className="learning-card"><div className="learning-card-heading"><span className="learning-icon"><FileText size={18}/></span><div><h2>Study material</h2><p>Reviewed starter notes for this competency.</p></div></div><div style={{padding:'8px 4px',lineHeight:1.7}}><p><strong>Remember:</strong> Write down the formula, units and one worked example before attempting practice. These notes are built-in starter content; uploaded document storage is a separate integration.</p><ul><li>Show each calculation step.</li><li>Convert units before substituting values.</li><li>Check whether the final unit is physically meaningful.</li></ul></div></section>
      </div>
      <aside className="learning-side">
        <section className="learning-card tutor-card"><div className="learning-card-heading"><span className="learning-icon"><Sparkles size={18}/></span><div><h2>Ask LearnWise</h2><p>Ask a question about this module.</p></div></div><textarea value={question} onChange={e=>{setQuestion(e.target.value);setTutorMessage('');}} placeholder="e.g. Explain the key idea with an example..."/><button className="learning-primary-btn" onClick={askTutor} disabled={!question.trim()}><Send size={14}/> Submit question</button>{tutorMessage && <p className="prototype-note" style={{lineHeight:1.6}}>{tutorMessage}</p>}</section>
        <section className="learning-card practice-card"><div className="learning-card-heading"><span className="learning-icon"><ClipboardCheck size={18}/></span><div><h2>Targeted practice</h2><p>Three questions from this competency.</p></div></div>
          {!practice && <button className="learning-primary-btn" onClick={beginPractice} disabled={busy}>{busy ? <LoaderCircle size={14}/> : <ClipboardCheck size={14}/>} Start practice</button>}
          {practice && !practiceResult && <div style={{display:'grid',gap:14,marginTop:12}}>{practice.questions.map((q,i)=><div key={q.id} style={{borderTop:'1px solid #eeeaf5',paddingTop:12}}><strong>{i+1}. {q.prompt}</strong><div style={{display:'grid',gap:7,marginTop:10}}>{q.options.map((o,j)=><button key={j} type="button" disabled={!!feedback[q.id] || busy} onClick={()=>chooseAnswer(q,o.value,i)} style={{textAlign:'left',padding:10,border:'1px solid #e4dfef',borderRadius:8,background:answers[q.id]===o.value?'#f0edff':'#fff',cursor:'pointer'}}>{o.label}</button>)}</div>{feedback[q.id] && <p style={{marginTop:8,color:feedback[q.id].correct?'#16834b':'#b45309'}}>{feedback[q.id].correct?'Correct!':'Not quite.'} {feedback[q.id].tooFast?'This quick response was saved but excluded from mastery evidence.':feedback[q.id].mastery?`Mastery estimate: ${Math.round(feedback[q.id].mastery.probability*100)}%`:''}</p>}</div>)}</div>}
          {practice && !practiceResult && <button className="learning-primary-btn" onClick={finishPractice} disabled={busy || Object.keys(feedback).length !== practice.questions.length} style={{marginTop:12}}>{busy?'Saving...':'Finish practice'}</button>}
          {practiceResult && <div style={{padding:12,background:'#f4f0ff',borderRadius:10,marginTop:12}}><Trophy size={20}/><h3>Practice complete</h3><p>{practiceResult.correct} correct out of {practiceResult.total} ({practiceResult.scorePercent}%).</p><button onClick={()=>{setPractice(null);setPracticeResult(null);}}>Try another set</button></div>}
          {error && <p role="alert" style={{color:'#b42318',fontSize:13}}>{error}</p>}
        </section>
        <button className={`complete-module-btn ${isCompleted?'is-complete':''}`} onClick={onToggleComplete}><CheckCircle2 size={17}/>{isCompleted?'Module marked complete':'Mark as completed'}</button>
      </aside>
    </div>
  </div>;
}
