import React, { useState } from 'react';
import { Bot, Send, Paperclip, Sparkles, BookOpen, FileText, User, X } from 'lucide-react';

const suggestions = [
  'Explain this topic in simple words',
  'Give me a B.Tech-level example',
  'What are the important exam points?',
  'Ask me 5 practice questions'
];

export default function AITutor() {
  const [subject, setSubject] = useState('Machine Learning');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [messages, setMessages] = useState([]);

  const sendMessage = (text = message) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages(old => [...old, { role: 'user', text: clean }, {
      role: 'assistant',
      text: `Thanks for your question about ${subject}! The LearnWise AI chat interface is ready. Once the backend and notes-based AI are connected, I’ll explain “${clean}” using your uploaded study material, with examples and exam-focused points. For now, this is a frontend demo response.`
    }]);
    setMessage('');
  };

  return <div className="content tutor-page">
    <div className="tutor-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR PERSONAL STUDY COMPANION</div><h1>Ask LearnWise <span>✦</span></h1><p className="subheading">Your notes, your questions, your pace. Let’s understand things better.</p></div><div className="tutor-status"><i/> AI tutor preview</div></div>
    <div className="tutor-layout">
      <section className="tutor-chat panel">
        <div className="chat-top"><div className="chat-bot-icon"><Bot size={21}/></div><div><b>LearnWise Tutor</b><small>Here to help you learn</small></div><span className="chat-online"><i/> Ready</span></div>
        <div className="chat-messages">
          <div className="chat-welcome"><div className="welcome-bot"><Sparkles size={25}/></div><h2>Hey! What are we learning today?</h2><p>Ask me to explain a concept, simplify your notes, or help you prepare for your exam.</p><div className="suggestion-grid">{suggestions.map(s=><button key={s} onClick={()=>sendMessage(s)}>{s}</button>)}</div></div>
          {messages.map((m,i)=><div className={`chat-message ${m.role}`} key={i}><div className="message-avatar">{m.role==='user'?<User size={16}/>:<Bot size={16}/>}</div><div className="message-bubble">{m.text}</div></div>)}
        </div>
        {file && <div className="attached-file"><FileText size={16}/><span>{file.name}</span><button onClick={()=>setFile(null)}><X size={15}/></button></div>}
        <div className="chat-composer"><label className="attach-button" title="Choose a notes file"><Paperclip size={18}/><input type="file" accept=".pdf,.doc,.docx,.txt" onChange={e=>setFile(e.target.files?.[0] || null)}/></label><input value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendMessage()} placeholder="Ask anything about your subjects..."/><button className="send-button" onClick={()=>sendMessage()} disabled={!message.trim()}><Send size={17}/></button></div>
        <div className="chat-disclaimer">AI Tutor preview · Responses are demo-only until backend integration.</div>
      </section>
      <aside className="tutor-side">
        <section className="panel tutor-context"><div className="side-panel-title"><BookOpen size={17}/><b>Study context</b></div><label>Choose subject</label><select value={subject} onChange={e=>setSubject(e.target.value)}><option>Machine Learning</option><option>Modern Cryptography</option><option>Data Structures</option></select><div className="context-note"><Sparkles size={16}/><p>Choose the subject you’re studying. The connected tutor will use its syllabus and uploaded notes to ground answers.</p></div></section>
        <section className="panel tutor-upload"><div className="side-panel-title"><FileText size={17}/><b>Your study material</b></div><div className="upload-drop"><Paperclip size={22}/><b>Add your notes</b><p>Choose a PDF, DOCX or TXT file to attach to this demo.</p><label className="upload-choose">Choose file<input type="file" accept=".pdf,.doc,.docx,.txt" onChange={e=>setFile(e.target.files?.[0] || null)}/></label></div><small>File selection only for now; upload and note reading will be added with the backend.</small></section>
      </aside>
    </div>
  </div>;
}
