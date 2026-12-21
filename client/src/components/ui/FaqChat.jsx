import { useEffect, useRef, useState } from 'react';
import { Bot, CircleHelp, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../api/client.js';
import '../../styles/faq.css';

export function FaqButton() {
  return <button type="button" className="btn btn-ghost btn-sm faq-button" aria-haspopup="dialog"
    onClick={() => window.dispatchEvent(new Event('open-quiz-faq'))}><CircleHelp size={16} /> EDUNEX chat</button>;
}

function uniqueKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
}

function guestKey() {
  let key = sessionStorage.getItem('edunex_chat_guest');
  if (!key) {
    key = uniqueKey();
    sessionStorage.setItem('edunex_chat_guest', key);
  }
  return key;
}

export default function FaqChat() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Conversation key={user?.id || user?._id || 'guest'} guest={!user} />;
}

const questions = [
  'How do I start a quiz?',
  'Where can I see my results?',
  'What if I refresh the page?',
  'How can I prepare for a quiz?',
  'Is there a time limit for quizzes?',
  'Can I change my answer?',
  'Why can’t I submit my quiz?',
  'Can I try the quiz again?',
  'When can I see the correct answers?',
  'How do I create a teacher account?',
  'Can you help me create a quiz?',
  'What was my last score?',
];
const greeting = { author: 'EDUNEX', text: 'Hi! Which part of EDUNEX would you like help with?' };

function Conversation({ guest }) {
  const dialog = useRef(null);
  const log = useRef(null);
  const [messages, setMessages] = useState([greeting]);
  const [draft, setDraft] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [opening, setOpening] = useState(0);
  const retry = useRef(null);
  const [session] = useState(() => guest ? { guestKey: guestKey() } : {});
  const [waiting, setWaiting] = useState(false);
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState('');
  const busy = useRef(false);

  useEffect(() => {
    const open = () => { if (!dialog.current.open) { dialog.current.showModal(); setOpening(n => n + 1); } };
    window.addEventListener('open-quiz-faq', open);
    return () => window.removeEventListener('open-quiz-faq', open);
  }, []);
  useEffect(() => { if (log.current && dialog.current?.open) log.current.scrollTop = log.current.scrollHeight; }, [messages, waiting]);

  useEffect(() => {
    if (!opening || loaded) return;
    let active = true;
    setHistoryError('');
    api.post('/faq/history', session).then(({ turns }) => {
      if (!active) return;
      setMessages([greeting, ...turns.flatMap(t => [{ author: 'You', text: t.question }, { author: 'EDUNEX', text: t.reply }])]);
      setLoaded(true);
    }).catch(error => { if (active) setHistoryError(error.message); });
    return () => { active = false; };
  }, [opening, loaded, session]);

  async function ask(question) {
    const text = question.trim();
    if (!loaded || !text || busy.current) return;
    busy.current = true;
    setWaiting(true);
    setPending(text);
    const requestId = retry.current?.text === text ? retry.current.requestId : uniqueKey();
    retry.current = { requestId, text };
    setDraft('');
    try {
      const [answer] = await Promise.all([
        api.post('/faq', { ...session, message: text, requestId }),
        new Promise(resolve => setTimeout(resolve, 1500)),
      ]);
      retry.current = null;
      setMessages((list) => [...list, { author: 'You', text }, { author: answer.author, text: answer.reply }]);
    } catch (error) {
      setMessages((list) => [...list, { author: 'EDUNEX', text: error.message }]);
      setDraft(text);
    } finally {
      busy.current = false;
      setWaiting(false);
      setPending('');
    }
  }

  return (
    <dialog className="faq-chat" ref={dialog} aria-labelledby="faq-title">
      <header className="row spread"><h2 id="faq-title"><Bot size={23} aria-hidden="true" /> EDUNEX Chatbot</h2>
        <button type="button" aria-label="Close EDUNEX chat" className="icon-btn" onClick={() => dialog.current.close()}><X size={20} /></button>
      </header>
      <div className="faq-scroll" ref={log}>
        <div role="log" aria-label="Conversation" aria-live="polite">{messages.map((message, i) => (
          <p className={'faq-bubble ' + (message.author === 'You' ? 'faq-mine' : '')} key={i}>
            <strong>{message.author}</strong>{message.text}
          </p>
        ))}</div>
        {!loaded && (historyError ? <p role="alert">{historyError} <button type="button" onClick={() => setOpening(n => n + 1)}>Retry</button></p> : <p role="status">Loading conversation…</p>)}
        {waiting && <><p className="faq-bubble faq-mine"><strong>You</strong>{pending}</p>
          <p className="faq-status" role="status">EDUNEX is replying…</p></>}

      </div>
      <div className="faq-choices" aria-label="Frequently asked questions">
        {questions.slice(page * 3, page * 3 + 3).map(question => (
          <button key={question} type="button" disabled={!loaded || waiting} onClick={() => ask(question)}>{question}</button>
        ))}
        <button className="faq-more" type="button" onClick={() => setPage(value => (value + 1) % Math.ceil(questions.length / 3))}>Show More FAQs</button>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); ask(draft); }}>
        <input aria-label="Your question" placeholder="Ask EDUNEX a question…" disabled={waiting} maxLength={400} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button className="btn btn-primary" aria-label="Send question" disabled={!loaded || !draft.trim() || waiting}><Send size={18} /></button>
      </form>
    </dialog>
  );
}
