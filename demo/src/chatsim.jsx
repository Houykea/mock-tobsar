import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Pencil, Lock, ChevronRight, Check } from 'lucide-react';
import { Header } from './ui.jsx';
import { track } from './analytics.js';
import { EXAMPLE_PRODUCT } from './tour.jsx';

/* ------------------------------------------------------------------ */
/* Simulated customer chat                                             */
/* A pretend customer asks, the AI drafts a reply from the seller's    */
/* own product and shop answers, and the seller approves it.           */
/* This is the same loop real AI replies use.                          */
/* ------------------------------------------------------------------ */

export const productOf = (s) => s.productList[0] || EXAMPLE_PRODUCT;
const money = (p) => `$${Number(p.price || 0).toFixed(2)}`;
const UNKNOWN = 'Good question! Let me check with the shop owner and get back to you.';

export const TURN_AVAILABLE = {
  ask: (p) => `Hi! Is the ${p.title} still available?`,
  reply: (p) => ({
    text: p.stock > 0
      ? `Yes, the ${p.title} is available. ${money(p)} each, ${p.stock} in stock. Would you like to order?`
      : `Sorry, the ${p.title} is out of stock right now. I’ll tell you when it’s back.`,
  }),
};
export const TURN_DELIVERY = {
  ask: () => 'How much is delivery?',
  reply: (p, s) => (s.facts.delivery ? { text: `Delivery: ${s.facts.delivery}` } : { text: UNKNOWN, missing: 'delivery' }),
};
export const TURN_LOCATION = {
  ask: () => 'Where is your shop?',
  reply: (p, s) => (s.facts.location ? { text: `You can find us here: ${s.facts.location}` } : { text: UNKNOWN, missing: 'location' }),
};

export function ChatSim({ s, turns, push, onSent, doneNode, sendTour }) {
  const p = productOf(s);
  const [idx, setIdx] = useState(0);
  const [msgs, setMsgs] = useState([]);
  const [draft, setDraft] = useState(null);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const [typing, setTyping] = useState(false);
  const endRef = useRef();

  useEffect(() => {
    if (idx >= turns.length) return undefined;
    const turn = turns[idx];
    const wait = idx === 0 ? 600 : 900;
    const t1 = setTimeout(() => {
      setMsgs((m) => [...m, { from: 'cust', text: turn.ask(p) }]);
      setTyping(true);
    }, wait);
    const t2 = setTimeout(() => {
      const r = turn.reply(p, s);
      setTyping(false);
      setDraft(r);
      setText(r.text);
      setEditing(false);
      track('sim_draft_shown', { turn: idx + 1, missing: r.missing || '' });
    }, wait + 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [idx]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, typing, draft, editing]);

  const send = () => {
    const final = text.trim();
    if (!final || !draft) return;
    const edited = final !== draft.text;
    setMsgs((m) => [...m, { from: 'me', text: final, edited }]);
    track('sim_reply_sent', { turn: idx + 1, edited });
    setDraft(null);
    onSent?.(idx);
    setIdx(idx + 1);
  };

  const finished = idx >= turns.length;

  return (
    <div className="scroll sim">
      {msgs.map((m, n) => (
        <div key={n} className={`sim-row ${m.from}`}>
          {m.from === 'cust' && <span className="sim-av">D</span>}
          <div>
            <div className={`bub ${m.from === 'me' ? 'out' : 'in'}`}>{m.text}</div>
            {m.from === 'me' && <small className="sim-sent"><Check size={10} strokeWidth={3} /> Sent{m.edited ? ' · you edited it' : ' · AI draft'}</small>}
          </div>
        </div>
      ))}

      {typing && <div className="sim-writing"><Sparkles size={13} /> AI is writing a reply…</div>}

      {draft && (
        <div className="sim-draft">
          <div className="sim-dh"><Sparkles size={13} /> AI draft <small>Only you see this</small></div>
          {editing
            ? <textarea className="sim-edit" rows={3} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
            : <p>{text}</p>}
          {draft.missing && (
            <button className="sim-teach" onClick={() => push('quickfacts')}>
              Your AI didn’t know this yet. Teach it <ChevronRight size={12} />
            </button>
          )}
          <div className="sim-btns">
            <button className="btn outline" onClick={() => { setEditing(!editing); track('sim_edit_toggled'); }}><Pencil size={14} /> {editing ? 'Done' : 'Edit'}</button>
            <button className="btn blue" data-tour={sendTour ? 'ai-send' : undefined} onClick={send} disabled={!text.trim()}><Send size={14} /> Send</button>
          </div>
        </div>
      )}

      {finished && doneNode}
      <div ref={endRef} />
    </div>
  );
}

/* A sample customer chat that lives in the Inbox once the first product exists. */
export function Convo({ s, set, back, push }) {
  const onSent = () => {
    track('sample_reply_sent');
    if (s.tour === 8) { track('tour_step_done', { step: 9 }); set({ tour: 9 }); }
  };
  return (
    <>
      <Header title="Dara" onBack={back} />
      <div className="tc-note"><Lock size={12} /> Sample customer. Real chats look just like this.</div>
      <ChatSim s={s} push={push} turns={[TURN_AVAILABLE]} sendTour onSent={onSent}
        doneNode={(
          <div className="sim-done" data-tour="sim-done">
            <b><Sparkles size={15} /> That’s how your AI helps</b>
            <p>Customer asks, AI drafts, you approve. Turn on AI replies later and it sends the easy ones for you.</p>
            <button className="btn blue" onClick={() => { track('sample_finish_setup'); push('setup'); }}>Finish setup</button>
          </div>
        )} />
    </>
  );
}
