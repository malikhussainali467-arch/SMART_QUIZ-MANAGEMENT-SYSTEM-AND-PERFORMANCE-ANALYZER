import { FaqButton } from '../../components/ui/FaqChat.jsx';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Flag, Send } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Loader } from '../../components/ui/Async.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { DIFFICULTY_LABEL, DIFFICULTY_TONE } from '../../utils/format.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** The quiz player: question navigator, flags, keyboard shortcuts and manual submit (untimed). */
export default function TakeQuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({}); // questionId -> { selected }
  const [flags, setFlags] = useState({}); // questionId -> true
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef({});
  const submitted = useRef(false);
  const storageKey = `edunex_attempt_${id}`;
  answersRef.current = answers;

  // Load the attempt (and restore answers saved in this browser after a refresh)
  useEffect(() => {
    api.get(`/attempts/${id}`)
      .then((res) => {
        if (res.attempt.status === 'submitted') return navigate(`/results/${id}`, { replace: true });
        const saved = JSON.parse(localStorage.getItem(storageKey) || localStorage.getItem(`smartquiz_attempt_${id}`) || 'null');
        if (saved) {
          setAnswers(saved.answers || {});
          setFlags(saved.flags || {});
          setIndex(Math.min(saved.index || 0, res.questions.length - 1));
        }
        setData(res);
      })
      .catch((e) => setError(e.message));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (data) localStorage.setItem(storageKey, JSON.stringify({ answers, flags, index }));
  }, [answers, flags, index, data, storageKey]);

  // Keyboard: A-D / 1-4 choose an option, arrows move between questions
  useEffect(() => {
    if (!data) return undefined;
    const onKey = (e) => {
      if (['TEXTAREA', 'INPUT'].includes(e.target.tagName) || confirming || document.querySelector('dialog[open]')) return;
      const curQ = data.questions[index];
      const pressed = e.key.length === 1 ? 'ABCDEF'.indexOf(e.key.toUpperCase()) : -1;
      const digit = Number(e.key) - 1;
      const choice = pressed >= 0 ? pressed : digit >= 0 && digit < 6 ? digit : -1;
      if (curQ.options[choice]) setAnswer(curQ.id, { selected: curQ.options[choice].index });
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, data.questions.length - 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const setAnswer = (questionId, value) => setAnswers((prev) => ({ ...prev, [questionId]: value }));

  async function submit() {
    const unansweredCount = data.questions.filter((item) => {
      const a = answersRef.current[item.id];
      return a?.selected === undefined || a?.selected === null;
    }).length;

    if (unansweredCount > 0) {
      toast.error(`Please answer all questions before submitting. ${unansweredCount} question(s) remaining.`);
      return;
    }

    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      const list = data.questions.map((item) => ({
        question: item.id,
        selected: answersRef.current[item.id]?.selected ?? null,
      }));
      await api.post(`/attempts/${id}/submit`, { answers: list });
      localStorage.removeItem(storageKey);
      navigate(`/results/${id}`, { replace: true, state: { fresh: true } });
    } catch (e) {
      submitted.current = false;
      setSubmitting(false);
      toast.error(e.message);
    }
  }

  if (error) return <div className="page" style={{ padding: 40 }}><div className="notice notice-bad">{error}</div></div>;
  if (!data) return <Loader />;

  const { questions, attempt } = data;
  const q = questions[index];
  const isAnswered = (question) => {
    const a = answers[question.id];
    return a?.selected !== undefined && a?.selected !== null;
  };
  const answeredCount = questions.filter(isAnswered).length;
  const unanswered = questions.length - answeredCount;

  return (
    <div className="player">
      <header className="player-head">
        <div className="player-head-inner">
          <FaqButton />
          <span className="player-title">{attempt.title}</span>
        </div>
        <div className="progress-line"><i style={{ width: `${(answeredCount / questions.length) * 100}%` }} /></div>
      </header>

      <div className="player-body">
        <div>
          <div className="card q-card" key={q.id}>
            <div className="row-wrap spread">
              <div className="row-wrap" style={{ gap: 8 }}>
                <span className="badge badge-muted">Question {index + 1} of {questions.length}</span>
                {q.topic && <span className="badge">{q.topic}</span>}
                <span className={`badge badge-${DIFFICULTY_TONE[q.difficulty]}`}>{DIFFICULTY_LABEL[q.difficulty]}</span>
                <span className="small muted">{q.marks} {q.marks === 1 ? 'mark' : 'marks'}</span>
              </div>
              <button className={`btn btn-sm ${flags[q.id] ? 'btn-soft' : 'btn-ghost'}`} onClick={() => setFlags({ ...flags, [q.id]: !flags[q.id] })}>
                <Flag size={15} /> {flags[q.id] ? 'Flagged' : 'Flag for later'}
              </button>
            </div>

            <h2 className="q-text">{q.text}</h2>

            <div className="options" role="radiogroup">
              {q.options.map((option, position) => (
                <button
                  key={option.index}
                  role="radio"
                  aria-checked={answers[q.id]?.selected === option.index}
                  className={`option ${answers[q.id]?.selected === option.index ? 'selected' : ''}`}
                  onClick={() => setAnswer(q.id, { selected: option.index })}
                >
                  <span className="option-key">{LETTERS[position]}</span>
                  {option.text}
                </button>
              ))}
            </div>

            <div className="player-actions">
              <button className="btn btn-ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronLeft size={18} /> Previous</button>
              {index < questions.length - 1 ? (
                <button className="btn btn-primary" onClick={() => setIndex(index + 1)}>Next <ChevronRight size={18} /></button>
              ) : (
                <button className="btn btn-primary" onClick={() => setConfirming(true)}><Send size={16} /> {unanswered > 0 ? `Finish quiz (${unanswered} left)` : 'Finish quiz'}</button>
              )}
            </div>
          </div>
          <p className="small faint center" style={{ marginTop: 14 }}>Tip: press A–D to choose an answer and ← → to move.</p>
        </div>

        <aside className="card navigator">
          <h3 style={{ marginBottom: 14 }}>Questions</h3>
          <div className="nav-grid">
            {questions.map((question, i) => (
              <button
                key={question.id}
                className={`nav-dot ${isAnswered(question) ? 'answered' : ''} ${flags[question.id] ? 'flagged' : ''} ${i === index ? 'current' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`Question ${i + 1}${isAnswered(question) ? ', answered' : ''}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="legend">
            <span><i className="dot" style={{ background: 'var(--accent)' }} /> Answered ({answeredCount})</span>
            <span><i className="dot" style={{ background: 'var(--warn)' }} /> Flagged ({Object.values(flags).filter(Boolean).length})</span>
          </div>
          <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={() => setConfirming(true)}>
            <Send size={16} /> {unanswered > 0 ? `Submit quiz (${unanswered} left)` : 'Submit quiz'}
          </button>
        </aside>
      </div>

      {confirming && (
        <Modal
          title={unanswered > 0 ? 'Cannot Submit: Quiz Incomplete' : 'Submit your quiz?'}
          onClose={() => setConfirming(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setConfirming(false)}>Keep working</button>
              {unanswered > 0 ? (
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    const firstUnansweredIndex = questions.findIndex((item) => !isAnswered(item));
                    if (firstUnansweredIndex !== -1) setIndex(firstUnansweredIndex);
                    setConfirming(false);
                  }}
                >
                  Go to question {questions.findIndex((item) => !isAnswered(item)) + 1}
                </button>
              ) : (
                <button className="btn btn-primary" disabled={submitting} onClick={() => submit()}>
                  {submitting ? 'Submitting…' : 'Submit now'}
                </button>
              )}
            </>
          }
        >
          <p>You answered <strong>{answeredCount}</strong> of {questions.length} questions.</p>
          {unanswered > 0 ? (
            <div className="notice notice-bad" style={{ marginTop: 12 }}>
              All questions must be answered before submitting. Please complete the remaining <strong>{unanswered}</strong> question(s).
            </div>
          ) : (
            <div className="notice notice-good" style={{ marginTop: 12 }}>
              All questions have been answered! Ready to submit.
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
