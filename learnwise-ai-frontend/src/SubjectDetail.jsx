
import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Upload,
  Play
} from 'lucide-react';

const moduleData = {
  'Machine Learning': [
    'Introduction to Machine Learning',
    'Supervised Learning',
    'Unsupervised Learning',
    'Neural Networks',
    'Model Evaluation'
  ],

  'Modern Cryptography': [
    'Introduction to Cryptography',
    'Symmetric Encryption',
    'DES and AES',
    'RSA Algorithm',
    'Diffie-Hellman Key Exchange',
    'Hash Functions and MAC'
  ],

  'Data Structures': [
    'Arrays and Linked Lists',
    'Stacks and Queues',
    'Trees and BST',
    'Graphs',
    'Searching and Sorting'
  ]
};

// Convert backend competency objects into readable module names.
function getCompetencyName(item, index) {
  if (typeof item === 'string') return item;

  return (
    item?.name ||
    item?.title ||
    item?.competency_name ||
    item?.competencyName ||
    item?.description ||
    item?.label ||
    `Competency ${index + 1}`
  );
}

export default function SubjectDetail({
  subject,
  completedModules = {},
  onBack,
  onStartModule
}) {
  const modules =
    subject.name === 'Electricity' && Array.isArray(subject.competencies)
      ? subject.competencies.map(getCompetencyName)
      : moduleData[subject.name] || [];

  const completedCount = modules.filter((_, index) =>
    completedModules[`${subject.name}::${index + 1}`]
  ).length;

  const remainingCount = modules.length - completedCount;

  return (
    <div className="content">
      <button className="back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Subjects
      </button>

      <div className="eyebrow">YOUR LEARNING LIBRARY</div>

      <div className="detail-heading">
        <div>
          <h1>{subject.name}</h1>
          <p>{subject.code} · Your subject workspace</p>
        </div>

        <div className="detail-icon">
          <BookOpen size={28} />
        </div>
      </div>

      <div className="detail-stats">
        <div>
          <span>Total Modules</span>
          <h2>{modules.length}</h2>
        </div>

        <div>
          <span>Completed</span>
          <h2>{completedCount}</h2>
        </div>

        <div>
          <span>Remaining</span>
          <h2>{remainingCount}</h2>
        </div>
      </div>

      <div className="module-heading">
        <div>
          <h2>Course Modules</h2>
          <p>Follow your syllabus and track your progress.</p>
        </div>

        <label className="upload-btn">
          <Upload size={16} /> Upload Notes

          <input
            type="file"
            accept=".pdf,.ppt,.pptx,.doc,.docx"
            hidden
            onChange={e => {
              if (e.target.files[0]) {
                alert(`Selected: ${e.target.files[0].name}`);
              }
            }}
          />
        </label>
      </div>

      <div className="module-list">
        {modules.length === 0 ? (
          <p className="empty-subjects">
            No modules available for this subject yet.
          </p>
        ) : (
          modules.map((module, index) => {
            const isCompleted =
              !!completedModules[`${subject.name}::${index + 1}`];

            return (
              <div className="module-item" key={index}>
                <div className="module-number">
                  {index + 1}
                </div>

                <div className="module-info">
                  <h3>{module}</h3>
                  <p>Module {index + 1}</p>
                </div>

                {isCompleted ? (
                  <CheckCircle2 className="module-done" />
                ) : (
                  <Circle className="module-pending" />
                )}

                <button
                  className="start-module-btn"
                  onClick={() =>
                    onStartModule?.(module, index + 1)
                  }
                >
                  <Play size={14} />
                  {isCompleted ? 'Review' : 'Start'}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
