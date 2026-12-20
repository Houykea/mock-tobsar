import React, { useState, useEffect, useRef } from 'react';
import {
  Check, ChevronRight, CircleHelp, Clock, Sparkles, MessageCircle, Tag, Truck, MapPin,
  Bot, Send, X, ArrowRight, PartyPopper, Bell, RotateCcw, Download, FlaskConical, Lock, Loader2,
} from 'lucide-react';
import { Header, Brand } from './ui.jsx';
import { track, subscribe, getEvents, clearEvents, exportEvents } from './analytics.js';
import './onboarding.css';

/* ------------------------------------------------------------------ */
/* Step definitions: short names, one action each, time + benefit      */
/* ------------------------------------------------------------------ */

export const STEPS = [
  { id: 'account', title: 'Create your account', min: 0 },
  {
    id: 'channel', title: 'Connect a chat app', time: '1 min', min: 1, cta: 'Connect', screen: 'channels',
    why: 'Your AI answers customers where they already message you.',
    help: 'TobSar reads new messages from your Facebook Page, Instagram, Telegram or TikTok and replies for you. You log in once, inside this app. We never post or message anyone without your OK, and you can disconnect anytime.',
  },
  {
    id: 'product', title: 'Add 1 product', time: '1 min', min: 1, cta: 'Add a product', screen: 'newproduct',
    why: 'Your AI can quote its price and stock to customers.',
    help: 'One product is enough to start. Take a photo and AI fills in the name and details. You only add the price. Add the rest of your products later.',
  },
  {
    id: 'knowledge', title: 'Answer 3 quick questions', time: '2 min', min: 2, cta: 'Start', screen: 'quickfacts',
    why: 'Prices, delivery and location are what customers ask most.',
    help: 'We ask one question at a time and show you an example answer. Tap a suggestion or type your own. Your AI uses these answers word for word.',
  },
  {
    id: 'test', title: 'Send a test message', time: '30 sec', min: 0.5, cta: 'Try it', screen: 'testchat',
    why: 'See how your AI replies before customers do.',
    help: 'This is a private chat between you and your AI. Customers never see it. Ask what your customers usually ask, like “How much is delivery?”.',
  },
  {
    id: 'ai', title: 'Turn on your AI', time: '10 sec', min: 0.2, cta: 'Turn on', action: 'ai',
    why: 'Your AI starts replying to customers. Pause it anytime.',
    help: 'Your AI sends only simple answers it is sure about, like prices, delivery and location. Anything unsure, bargaining or complaints wait for you.',
  },
];

export const stepById = (id) => STEPS.find((x) => x.id === id);
export const doneCount = (s) => STEPS.filter((x) => s.steps[x.id]).length;
export const nextStep = (s) =>
  STEPS.find((x) => !s.steps[x.id] && !s.skipped.includes(x.id)) || STEPS.find((x) => !s.steps[x.id]) || null;
const minutesLeft = (s) => Math.max(1, Math.round(STEPS.filter((x) => !s.steps[x.id]).reduce((a, x) => a + x.min, 0)));

/* ------------------------------------------------------------------ */
/* Reminder copy: links to the exact next step                         */
/* ------------------------------------------------------------------ */

const REMINDER = {
  channel: ['Your AI can’t answer customers yet', 'Connect Facebook in about 1 minute so your AI can start replying.'],
  product: ['Add 1 product for your AI', 'Snap a photo so your AI can quote the price. About 1 minute.'],
  knowledge: ['3 quick questions left', 'Tell your AI your prices, delivery and location. About 2 minutes.'],
  test: ['See how your AI replies', 'Send it a private test message. 30 seconds.'],
  ai: ['One tap left', 'Turn on your AI and it starts replying to customers.'],
};

export function reminderFor(s) {
  const n = nextStep(s);
  if (!n) return null;
  const [title, body] = REMINDER[n.id];
  return { stepId: n.id, title, body, progress: `${doneCount(s)} of 6 done` };
}

/* ------------------------------------------------------------------ */
/* 2. Simplified checklist                                             */
/* ------------------------------------------------------------------ */

export function SetupChecklist({ s, set, push, back, go, openHelp }) {
  const done = doneCount(s);
  const allDone = done === STEPS.length;
  const [open, setOpen] = useState(() => (s.focusStep && !s.steps[s.focusStep] ? s.focusStep : nextStep(s)?.id));

  useEffect(() => { track('setup_viewed', { done }); if (s.focusStep) set({ focusStep: null }); }, []);

  const runStep = (x) => {
    track('step_started', { step: x.id });
    if (x.action === 'ai') {
      set({ aiOn: true, steps: { ...s.steps, ai: true }, toast: 'Your AI is on' });
      track('step_completed', { step: 'ai' });
      return;
    }
    push(x.screen);
  };

  const skip = (x) => {
    track('step_skipped', { step: x.id });
    const skipped = s.skipped.includes(x.id) ? s.skipped : [...s.skipped, x.id];
    set({ skipped });
    const n = STEPS.find((y) => !s.steps[y.id] && !skipped.includes(y.id) && y.id !== x.id);
    setOpen(n?.id || null);
  };

  return (
    <>
      <Header title="Set up your AI" onBack={back}
        right={<button className="rbtn" aria-label="Help" onClick={() => openHelp({ title: 'How setup works', body: 'Finish 6 short steps and your AI starts answering customers. You can skip a step and come back to it. Your progress is saved.' })}><CircleHelp size={19} /></button>} />
      <div className="scroll setupscr">
        {allDone ? (
          <div className="card alldone">
            <PartyPopper size={34} color="#1f4fe6" />
            <h2>Your AI is ready</h2>
            <p>It now answers simple questions for you. Hard ones wait in your Inbox.</p>
            <button className="btn blue big" onClick={() => go('home')}>Go to Home</button>
          </div>
        ) : (
          <>
            <div className="row between">
              <h2 className="donecount">{done} of 6 done</h2>
              <span className="timeleft"><Clock size={13} /> About {minutesLeft(s)} min left</span>
            </div>
            <div className="progress"><i style={{ width: `${(done / 6) * 100}%` }} /></div>
            <p className="getline"><Sparkles size={13} color="#1f4fe6" /> When you finish, your AI answers customers for you.</p>
          </>
        )}

        {STEPS.map((x, n) => {
          const isDone = s.steps[x.id];
          const skipped = !isDone && s.skipped.includes(x.id);
          if (isDone) {
            return (
              <div key={x.id} className="doneitem">
                <span className="chk"><Check size={12} strokeWidth={3} /></span>
                <s>{x.title}</s>
              </div>
            );
          }
          if (open === x.id) {
            return (
              <div key={x.id} className="step current">
                <div className="row start">
                  <span className="num blue">{n + 1}</span>
                  <div className="grow">
                    <b>{x.title}</b>
                    <p>{x.why}</p>
                    <span className="timechip"><Clock size={11} /> {x.time}</span>
                  </div>
                </div>
                <button className="btn blue tall" onClick={() => runStep(x)}>{x.cta}</button>
                <div className="row between steplinks">
                  <button onClick={() => { track('help_opened', { step: x.id }); openHelp({ title: x.title, body: x.help }); }}><CircleHelp size={14} /> Help</button>
                  <button onClick={() => skip(x)}>Do it later</button>
                </div>
              </div>
            );
          }
          return (
            <button key={x.id} className="step" onClick={() => setOpen(x.id)}>
              <span className="num">{n + 1}</span>
              <span className="grow">
                <b>{x.title}</b>
                <small className="muted">{skipped ? 'Skipped · tap to do it now' : x.time}</small>
              </span>
              <ChevronRight size={18} color="#8a93a3" />
            </button>
          );
        })}

        <button className="stuck" onClick={() => { track('support_opened'); go('inbox'); }}>
          <MessageCircle size={14} /> Stuck? Chat with TobSar support
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Connect a chat app: one recommended option, stays in the app     */
/* ------------------------------------------------------------------ */

const OTHERS = ['Telegram', 'Instagram', 'TikTok'];

export function ConnectChannel({ s, set, back, openHelp }) {
  const [sheet, setSheet] = useState(null);
  const has = (n) => s.channels.includes(n);
  const any = s.channels.length > 0;

  const onConnected = (name) => {
    const channels = has(name) ? s.channels : [...s.channels, name];
    set({ channels, channel: channels.join(' · '), steps: { ...s.steps, channel: true } });
    track(any ? 'channel_added' : 'step_completed', { step: 'channel', channel: name });
  };

  return (
    <>
      <Header title="Connect a chat app" onBack={back}
        right={<button className="rbtn" aria-label="Help" onClick={() => openHelp({ title: 'Connect a chat app', body: stepById('channel').help })}><CircleHelp size={19} /></button>} />
      <div className="scroll">
        <p className="cc-intro">Pick the app where <b>most</b> customers message you. You can add more later.</p>

        <div className={`card cc-rec ${has('Facebook') ? 'ok' : ''}`}>
          <span className="cc-badge">Most sellers use this</span>
          <div className="row">
            <Brand name="Facebook" size={42} />
            <div className="grow"><b>Facebook Page</b><small className="muted">Messenger chats from your Page</small></div>
          </div>
          {has('Facebook')
            ? <div className="cc-done"><Check size={16} /> Connected</div>
            : <button className="btn blue tall" onClick={() => { track('connect_started', { channel: 'Facebook' }); setSheet('Facebook'); }}>Connect Facebook</button>}
        </div>

        <div className="lbl-sec">Other apps</div>
        <div className="card list">
          {OTHERS.map((n) => (
            <div key={n} className="chrow">
              <Brand name={n} />
              <div className="grow"><b>{n}</b><small className="muted">{has(n) ? 'Connected' : n === 'Telegram' ? 'Chats with your shop bot' : n === 'Instagram' ? 'Direct messages' : 'Comments and messages'}</small></div>
              {has(n)
                ? <span className="connect ok"><Check size={14} /> Connected</span>
                : <button className="connect" onClick={() => { track('connect_started', { channel: n }); setSheet(n); }}>Connect</button>}
            </div>
          ))}
        </div>

        {any ? (
          <button className="btn blue big" style={{ marginTop: 6 }} onClick={back}>Next step <ArrowRight size={17} /></button>
        ) : (
          <p className="foot center"><Lock size={11} /> You log in inside TobSar. We never post or message anyone without your OK.</p>
        )}
      </div>
      {sheet && <ConnectSheet name={sheet} onClose={() => setSheet(null)} onConnected={onConnected} openHelp={openHelp} />}
    </>
  );
}

function ConnectSheet({ name, onClose, onConnected, openHelp }) {
  // intro → opening → auth → linking → done. Every stage shows what is happening.
  const [stage, setStage] = useState('intro');
  const [page, setPage] = useState(true);
  const t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);
  useEffect(() => { track('connect_stage', { channel: name, stage }); }, [stage]);

  const go = (next, ms, after) => { setStage(next); t.current = setTimeout(after, ms); };
  const start = () => go('opening', 1300, () => setStage('auth'));
  const allow = () => go('linking', 1700, () => { setStage('done'); onConnected(name); });
  const cancel = () => { if (stage !== 'done') track('connect_cancelled', { channel: name, stage }); onClose(); };
  const steps = ['Log in', 'Allow access', 'Done'];
  const at = { intro: -1, opening: 0, auth: 1, linking: 2, done: 3 }[stage];
  const account = name === 'Telegram' ? 'Yijia Shop Bot' : name === 'TikTok' ? '@yijia.shop' : 'Yijia Shop';

  return (
    <>
      <div className="scrim" style={{ zIndex: 25 }} onClick={cancel} />
      <div className="bsheet">
        <span className="handle" />
        <button className="bs-x" onClick={cancel} aria-label="Close"><X size={18} /></button>

        {stage !== 'intro' && stage !== 'done' && (
          <div className="cs-track">
            {steps.map((l, n) => (
              <div key={l} className={`cs-st ${n < at ? 'done' : n === at ? 'cur' : ''}`}>
                <span>{n < at ? <Check size={11} strokeWidth={3} /> : n + 1}</span>{l}
              </div>
            ))}
          </div>
        )}

        {stage === 'intro' && (
          <>
            <Brand name={name} size={48} />
            <h3>Connect {name}</h3>
            <ol className="cs-list">
              <li><span>1</span> Log in to {name}</li>
              <li><span>2</span> Pick your {name === 'Telegram' ? 'shop bot' : name === 'TikTok' ? 'account' : 'Page'} and tap Allow</li>
              <li><span>3</span> You’re back here. We keep your place</li>
            </ol>
            <p className="cs-time"><Clock size={12} /> About 1 minute</p>
            <button className="btn blue big" onClick={start}>Continue</button>
          </>
        )}

        {stage === 'opening' && (
          <div className="cs-wait">
            <Loader2 size={30} className="spin" color="#1f4fe6" />
            <b>Opening {name} securely…</b>
            <small className="muted">This takes a few seconds. Don’t close the app.</small>
          </div>
        )}

        {stage === 'auth' && (
          <div className="cs-auth">
            <div className="row"><Brand name={name} size={28} /><b>{name}</b><span className="cs-lock"><Lock size={11} /> Secure login</span></div>
            <p><b>TobSar</b> wants to read and reply to messages for:</p>
            <label className="cs-pick">
              <input type="checkbox" checked={page} onChange={(e) => setPage(e.target.checked)} />
              <span className="avatar sm" /> <span className="grow"><b>{account}</b><small className="muted">Logged in as Yijia</small></span>
            </label>
            <button className="btn blue big" disabled={!page} onClick={allow}>Allow</button>
            <button className="cs-cancel" onClick={cancel}>Cancel</button>
          </div>
        )}

        {stage === 'linking' && (
          <div className="cs-wait">
            <div className="cs-bar"><i /></div>
            <b>Linking {account}…</b>
            <small className="muted">Checking for new messages</small>
          </div>
        )}

        {stage === 'done' && (
          <div className="cs-wait">
            <span className="cs-ok"><Check size={28} strokeWidth={3} /></span>
            <h3>{name} connected</h3>
            <small className="muted">Your AI can now see new messages from {account}.</small>
            <button className="btn blue big" style={{ marginTop: 18 }} onClick={onClose}>Done</button>
          </div>
        )}

        {stage !== 'done' && (
          <button className="cs-help" onClick={() => { track('help_opened', { step: 'channel', stage }); openHelp({ title: `Trouble connecting ${name}?`, body: 'Make sure you are an admin of the Page or account. If the login page doesn’t open, update the app and try again. Still stuck? Our team can connect it with you in chat.' }); }}>
            <CircleHelp size={13} /> Having trouble?
          </button>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Shop knowledge: 3 questions, one at a time, with examples         */
/* ------------------------------------------------------------------ */

export const QUESTIONS = [
  {
    id: 'prices', icon: Tag, q: 'What do your products usually cost?', ask: 'How much is this?',
    placeholder: 'e.g. Most items are $5–$20', chips: ['Most items under $10', '$10–$30', '$30–$100', 'Prices are on each photo'],
  },
  {
    id: 'delivery', icon: Truck, q: 'How much is delivery?', ask: 'How much for delivery?',
    placeholder: 'e.g. $1.50 in Phnom Penh, $2.50 to provinces', chips: ['Free delivery', '$1.50 in Phnom Penh', '$2.50 to provinces', 'Pay on arrival (COD)'],
  },
  {
    id: 'location', icon: MapPin, q: 'Where can customers find you?', ask: 'Where is your shop?',
    placeholder: 'e.g. Street 271, Toul Kork, Phnom Penh', chips: ['Online only', 'Phnom Penh', 'Siem Reap', 'Battambang'],
  },
];

export function QuickFacts({ s, set, back, openHelp }) {
  const first = Math.max(0, QUESTIONS.findIndex((x) => !s.facts[x.id]));
  const [i, setI] = useState(first);
  const [val, setVal] = useState(s.facts[QUESTIONS[first].id] || '');
  const q = QUESTIONS[i];
  const Icon = q.icon;

  const addChip = (c) => setVal(val ? (val.includes(c) ? val : `${val}, ${c}`) : c);

  const advance = (facts) => {
    if (i < QUESTIONS.length - 1) {
      setI(i + 1);
      setVal(facts[QUESTIONS[i + 1].id] || '');
      return;
    }
    const all = QUESTIONS.every((x) => facts[x.id]);
    if (all) {
      set({ facts, steps: { ...s.steps, knowledge: true }, toast: 'Your AI learned 3 answers' });
      track('step_completed', { step: 'knowledge' });
    } else {
      set({ facts, toast: `${QUESTIONS.filter((x) => facts[x.id]).length} of 3 saved. Finish the rest later.` });
    }
    back();
  };

  const save = () => {
    const facts = { ...s.facts, [q.id]: val.trim() };
    track('fact_saved', { fact: q.id });
    set({ facts });
    advance(facts);
  };
  const skip = () => { track('fact_skipped', { fact: q.id }); advance(s.facts); };

  return (
    <>
      <Header title={`Question ${i + 1} of 3`} onBack={back}
        right={<button className="rbtn" aria-label="Help" onClick={() => openHelp({ title: 'Why these questions?', body: stepById('knowledge').help })}><CircleHelp size={19} /></button>} />
      <div className="qf-prog">{QUESTIONS.map((x, n) => <i key={x.id} className={n < i || s.facts[x.id] ? 'done' : n === i ? 'cur' : ''} />)}</div>
      <div className="scroll qf" key={i}>
        <span className="qf-ic"><Icon size={20} /></span>
        <h2>{q.q}</h2>
        <div className="qf-ex">
          <small className="muted">Customers often ask</small>
          <div className="bub in">{q.ask}</div>
          <div className="bub out">{val ? val : <span style={{ opacity: .75 }}>Your answer shows here</span>}</div>
        </div>

        <textarea className="qf-in" rows={2} placeholder={q.placeholder} value={val} onChange={(e) => setVal(e.target.value)} />
        <small className="muted" style={{ margin: '14px 0 8px' }}>Tap to add</small>
        <div className="tagwrap">
          {q.chips.map((c) => <button key={c} className={`ptag ${val.includes(c) ? 'on' : ''}`} onClick={() => addChip(c)}>{c}</button>)}
        </div>
      </div>
      <div className="qf-foot">
        <button className="btn outline" onClick={skip}>Skip</button>
        <button className="btn blue" disabled={!val.trim()} onClick={save}>{i < 2 ? 'Next' : 'Save'}</button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Private test chat                                                */
/* ------------------------------------------------------------------ */

function aiReply(text, s) {
  const t = text.toLowerCase();
  const pick = (id) => s.facts[id];
  if (/deliver|ship|ដឹក/.test(t)) return pick('delivery') ? [pick('delivery'), null] : [null, 'delivery'];
  if (/where|location|address|shop|នៅ/.test(t)) return pick('location') ? [pick('location'), null] : [null, 'location'];
  if (/price|much|cost|\$|ថ្លៃ/.test(t)) return pick('prices') ? [pick('prices'), null] : [null, 'prices'];
  if (/hi|hello|សួស្តី/.test(t)) return ['Hello! 👋 How can I help you today?', null];
  return [null, 'other'];
}

export function TestChat({ s, set, back, push }) {
  const [msgs, setMsgs] = useState([{ from: 'ai', text: 'Hi! I’m your shop’s AI. Ask me what customers usually ask.' }]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef();
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, typing]);

  const sendMsg = (q) => {
    if (!q.trim() || typing) return;
    setMsgs((m) => [...m, { from: 'me', text: q }]);
    setText('');
    setTyping(true);
    setTimeout(() => {
      const [answer, missing] = aiReply(q, s);
      setTyping(false);
      setMsgs((m) => [...m, answer
        ? { from: 'ai', text: answer }
        : { from: 'ai', text: 'Good question! Let me check with the shop owner and get back to you.', missing }]);
      if (!s.steps.test) {
        set({ steps: { ...s.steps, test: true } });
        track('step_completed', { step: 'test', answered: !!answer });
      }
    }, 900);
  };

  return (
    <>
      <Header title="Test your AI" onBack={back} />
      <div className="tc-note"><Lock size={12} /> Private test. Customers never see this chat.</div>
      <div className="scroll tc">
        {msgs.map((m, n) => (
          <div key={n} className={`tc-row ${m.from}`}>
            {m.from === 'ai' && <span className="tc-av"><Bot size={14} /></span>}
            <div>
              <div className={`bub ${m.from === 'me' ? 'out' : 'in'}`}>{m.text}</div>
              {m.missing && m.missing !== 'other' && (
                <button className="tc-miss" onClick={() => push('quickfacts')}>Your AI didn’t know this. Teach it <ChevronRight size={12} /></button>
              )}
            </div>
          </div>
        ))}
        {typing && <div className="tc-row ai"><span className="tc-av"><Bot size={14} /></span><div className="bub in typing"><i /><i /><i /></div></div>}
        <div ref={endRef} />
      </div>
      <div className="tc-foot">
        <div className="chips" style={{ padding: '0 0 10px' }}>
          {['How much is delivery?', 'Where is your shop?', 'How much is this?'].map((c) => <button key={c} className="chip" onClick={() => sendMsg(c)}>{c}</button>)}
        </div>
        <div className="row">
          <input className="tc-in" placeholder="Type like a customer…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMsg(text)} />
          <button className="tc-send" onClick={() => sendMsg(text)} aria-label="Send"><Send size={17} /></button>
        </div>
        {s.steps.test && <button className="btn blue" style={{ marginTop: 10 }} onClick={back}>Looks good, next step</button>}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Help sheet + push reminder                                          */
/* ------------------------------------------------------------------ */

export function HelpSheet({ help, onClose, onChat }) {
  return (
    <>
      <div className="scrim" style={{ zIndex: 45 }} onClick={onClose} />
      <div className="bsheet" style={{ zIndex: 46 }}>
        <span className="handle" />
        <span className="hs-ic"><CircleHelp size={22} /></span>
        <h3>{help.title}</h3>
        <p className="hs-body">{help.body}</p>
        <button className="btn blue big" onClick={onClose}>Got it</button>
        <button className="cs-cancel" onClick={onChat}><MessageCircle size={14} /> Chat with TobSar support</button>
      </div>
    </>
  );
}

export function PushBanner({ r, onTap, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 7000); return () => clearTimeout(t); }, []);
  return (
    <button className="push" onClick={onTap}>
      <span className="push-ic"><Bot size={18} /></span>
      <span className="grow">
        <span className="row between"><b>TobSar</b><small className="muted">now</small></span>
        <b className="push-t">{r.title}</b>
        <small className="push-b">{r.body}</small>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Test panel (desktop only): run 3–5 seller tests, track setup rate    */
/* ------------------------------------------------------------------ */

export function TestPanel({ s, onReset, onRemind, onRestartTour }) {
  const [events, setEvents] = useState(getEvents);
  useEffect(() => subscribe(setEvents), []);
  const done = doneCount(s);
  const start = events.find((e) => e.name === 'session_started')?.t;
  const finish = events.find((e) => e.name === 'setup_finished')?.t;
  const fmt = (ms) => `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
  const count = (n) => events.filter((e) => e.name === n).length;

  return (
    <aside className="tpanel">
      <h4><FlaskConical size={15} /> Test controls</h4>
      <p className="muted">For seller tests. Not part of the app.</p>
      <p className="tp-acct">{s.signedIn ? <>Signed in with <b>{s.account?.provider}</b> · {s.channels.length ? s.channels.join(', ') : 'no chats connected'}</> : 'Not signed in'}</p>

      <div className="tp-kpi">
        <div><b>{done}/6</b><small>Steps done</small></div>
        <div><b>{finish ? 'Yes' : 'No'}</b><small>Finished</small></div>
        <div><b>{finish && start ? fmt(finish - start) : '–'}</b><small>Time to finish</small></div>
      </div>
      <div className="tp-kpi">
        <div><b>{count('step_skipped')}</b><small>Skips</small></div>
        <div><b>{count('help_opened')}</b><small>Help opens</small></div>
        <div><b>{count('connect_cancelled')}</b><small>Connect cancels</small></div>
      </div>

      <div className="tp-btns">
        <button onClick={() => onRemind('push')}><Bell size={13} /> Send reminder (push)</button>
        <button onClick={() => onRemind('chat')}><MessageCircle size={13} /> Send reminder (chat)</button>
        <button onClick={onRestartTour}><RotateCcw size={13} /> Restart product tour</button>
        <button onClick={exportEvents}><Download size={13} /> Export events</button>
        <button className="danger" onClick={() => { if (window.confirm('Start a new tester session? This clears progress and events.')) onReset(); }}><RotateCcw size={13} /> New tester</button>
      </div>

      <h5>Events</h5>
      <ol className="tp-log">
        {[...events].reverse().slice(0, 40).map((e, n) => {
          const { t, name, ...rest } = e;
          return <li key={n}><time>{new Date(t).toLocaleTimeString()}</time> <b>{name}</b> <span>{Object.values(rest).join(' · ')}</span></li>;
        })}
      </ol>
      <button className="tp-clear" onClick={clearEvents}>Clear log</button>
    </aside>
  );
}
