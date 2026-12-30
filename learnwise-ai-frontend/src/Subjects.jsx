
import React, { useEffect, useState } from 'react';
import { Plus, Search, BookOpen, ArrowUpRight, X } from 'lucide-react';
import { getCompetencies } from './api';

const initialSubjects = [
  { name: 'Machine Learning', code: 'CSE 305', modules: 5, completed: 3, color: 'violet' },
  { name: 'Modern Cryptography', code: 'CSE 322', modules: 6, completed: 3, color: 'blue' },
  { name: 'Data Structures', code: 'CSE 201', modules: 5, completed: 4, color: 'mint' },
];

export default function Subjects({ onSelectSubject }) {
  const [subjects, setSubjects] = useState(initialSubjects);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCompetencies() {
      try {
        setLoading(true);
        setError('');

        const data = await getCompetencies();

        if (!Array.isArray(data)) {
          throw new Error('Unexpected competencies response.');
        }

        if (active) {
          const electricitySubject = {
            name: 'Electricity',
            code: 'P0 - ELECTRICITY',
            modules: data.length,
            completed: 0,
            color: 'violet',
            competencies: data,
            isBackendSubject: true,
          };

          setSubjects([
            electricitySubject,
            ...initialSubjects,
          ]);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load Electricity competencies.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCompetencies();

    return () => {
      active = false;
    };
  }, []);

  const addSubject = (e) => {
    e.preventDefault();

    if (!newSubject.trim()) return;

    setSubjects(prev => [
      ...prev,
      {
        name: newSubject.trim(),
        code: 'NEW SUBJECT',
        modules: 0,
        completed: 0,
        color: 'violet',
      },
    ]);

    setNewSubject('');
    setShowForm(false);
  };

  const filtered = subjects.filter(subject =>
    subject.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="content subjects-page">
      <div className="eyebrow">YOUR LEARNING LIBRARY</div>

      <div className="subjects-heading">
        <div>
          <h1>My Subjects</h1>
          <p>Manage your subjects and track your academic progress.</p>
        </div>

        <button
          className="add-subject-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} /> Add Subject
        </button>
      </div>

      {error && (
        <div className="empty-subjects">
          Could not load live Electricity data: {error}
          <p>Check that the backend is running and you are logged in.</p>
        </div>
      )}

      <div className="subject-summary">
        <div>
          <span>Total Subjects</span>
          <h2>{subjects.length}</h2>
        </div>

        <div>
          <span>Modules Completed</span>
          <h2>{subjects.reduce((sum, s) => sum + s.completed, 0)}</h2>
        </div>

        <div>
          <span>Total Modules</span>
          <h2>{subjects.reduce((sum, s) => sum + s.modules, 0)}</h2>
        </div>
      </div>

      <div className="subject-search">
        <Search size={18} />
        <input
          placeholder="Search your subjects..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="empty-subjects">Loading your subjects...</p>
      ) : (
        <>
          <div className="subject-cards">
            {filtered.map(subject => {
              const progress = subject.modules
                ? Math.round(subject.completed / subject.modules * 100)
                : 0;

              return (
                <div className="subject-card" key={subject.code}>
                  <div className={`subject-card-icon ${subject.color}`}>
                    <BookOpen size={23} />
                  </div>

                  <span className="subject-code">{subject.code}</span>

                  <h3>{subject.name}</h3>

                  <p>
                    {subject.modules} competencies/modules ·{' '}
                    {subject.completed} completed
                  </p>

                  <div className="subject-progress">
                    <div style={{ width: `${progress}%` }} />
                  </div>

                  <div className="subject-card-footer">
                    <span>{progress}% completed</span>
                    <button onClick={() => onSelectSubject?.(subject)}>
                      View subject <ArrowUpRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <p className="empty-subjects">
              No subjects found. Try another search.
            </p>
          )}
        </>
      )}

      {showForm && (
        <div className="modal-overlay">
          <form className="subject-modal" onSubmit={addSubject}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowForm(false)}
            >
              <X size={19} />
            </button>

            <h2>Add a new subject</h2>
            <p>Start organizing your learning materials.</p>

            <label>Subject name</label>
            <input
              autoFocus
              placeholder="e.g. Artificial Intelligence"
              value={newSubject}
              onChange={e => setNewSubject(e.target.value)}
            />

            <button className="add-subject-btn" type="submit">
              <Plus size={16} /> Create Subject
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
