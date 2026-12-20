import React, { useState, useEffect, useMemo } from 'react';
import {
  X, Tag, Truck, MapPin, QrCode, Clock, Phone, ChevronDown, ChevronUp, Plus, Info, CalendarDays, Check,
  Send, Mail, Store, ArrowRight, Banknote, MoreHorizontal, Trash2,
} from 'lucide-react';
import { Brand } from './ui.jsx';
import { track } from './analytics.js';
import './knowledge.css';

/* ---------- helpers ---------- */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const KM_DIGITS = '០១២៣៤៥៦៧៨៩';
export const tidyPhone = (v) => {
  const d = v.replace(/[០-៩]/g, (c) => String(KM_DIGITS.indexOf(c))).replace(/\D/g, '');
  if (d.length < 8) return v.replace(/[០-៩]/g, (c) => String(KM_DIGITS.indexOf(c)));
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
};
const money = (v) => (v === '' || v == null ? '—' : `$${Number(v).toFixed(2).replace(/\.00$/, '')}`);
const num = (v) => v.replace(/[^\d.]/g, '');

export const K_NEEDED = ['pay', 'delivery', 'branch'];
export const kDoneCount = (s) => K_NEEDED.filter((k) => s.knowledge?.[k]).length;

/* summaries used by the checklist and by the AI's test chat */
export function summarize(key, v) {
  if (!v) return '';
  if (key === 'pay') return [...v.methods, v.note].filter(Boolean).join(', ');
  if (key === 'delivery') {
    if (!v.deliver) return 'Pickup only at the shop';
    const base = {
      same: `${money(v.fee)} per order`,
      items: `1 item ${money(v.i1)}, 2 items ${money(v.i2)}, 3+ free`,
      free: 'Free delivery',
      over: `Free over ${money(v.over)}, otherwise ${money(v.otherwise)}`,
      tell: 'I confirm the fee with each customer',
    }[v.mode];
    const areas = Object.entries(v.areas || {}).filter(([, f]) => f !== '').map(([a, f]) => `${a} ${money(f)}`);
    return [base, ...areas, v.cod && 'Cash on delivery OK', v.courier].filter(Boolean).join(' · ');
  }
  if (key === 'branch') return [v.name, v.address].filter(Boolean).join(', ');
  if (key === 'hours') {
    if (v.allDay) return 'Open 24 hours';
    const closed = v.closed.length ? ` · closed ${v.closed.join(', ')}` : '';
    return `${v.from}–${v.to}${closed}`;
  }
  if (key === 'contacts') return v.list.filter((c) => c.value).map((c) => `${c.type} ${c.value}`).join(' · ');
  return '';
}

/* ---------- shell for every sheet ---------- */

function KSheet({ title, sub, onClose, hint, canSave, onSave, children, compact }) {
  return (
    <>
      <div className="scrim" style={{ zIndex: 44 }} onClick={onClose} />
      <div className={`ksheet ${compact ? 'compact' : ''}`}>
        <span className="handle" />
        <div className="ks-head"><b>{title}</b><button className="ks-x" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className="ks-body">
          {sub && <p className="ks-sub">{sub}</p>}
          {children}
        </div>
        <div className="ks-foot">
          {!canSave && hint && <small>{hint}</small>}
          <button className={`btn big ks-save ${canSave ? 'on' : ''}`} disabled={!canSave} onClick={onSave}>Save</button>
        </div>
      </div>
    </>
  );
}

/* ---------- 1. How customers pay (Prices / QR code) ---------- */

const PAY = [
  ['ABA', 'ABA', '#0b5f7f', '#e3f1f6'],
  ['ACLEDA', 'AC', '#1f3f99', '#e6ecfb'],
  ['Wing', 'W', '#5aa21a', '#ecf7e3'],
  ['KHQR (any bank)', 'KH', '#d62828', '#fdeaea', 'Customers scan with any bank app'],
  ['Cash at the shop', 'cash', '#2f9e5b', '#e6f6ec'],
  ['Other', 'more', '#6b7280', '#eef0f3'],
];

function PaySheet({ init, delivery, onClose, onSave, openDelivery }) {
  const [loading, setLoading] = useState(true);
  const [methods, setMethods] = useState(init?.methods || []);
  const [note, setNote] = useState(init?.note || '');
  const [noteOpen, setNoteOpen] = useState(!!init?.note);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 700); return () => clearTimeout(t); }, []);
  const tog = (m) => setMethods(methods.includes(m) ? methods.filter((x) => x !== m) : [...methods, m]);

  return (
    <KSheet title="How customers pay" sub="Pick every way you accept. The AI only offers these." onClose={() => onClose({ methods, note })}
      hint="Pick at least one way to pay" canSave={methods.length > 0} onSave={() => onSave({ methods, note })}>
      {loading ? (
        <div className="ks-skel"><i className="t" />{[0, 1, 2].map((n) => <div key={n}><i className="c" /><i className="b" /></div>)}</div>
      ) : (
        <div className="ks-list">
          {PAY.map(([name, mark, fg, bg, sub]) => {
            const on = methods.includes(name);
            return (
              <button key={name} className={`ks-opt ${on ? 'on' : ''}`} onClick={() => tog(name)}>
                <span className="ks-mark" style={{ color: fg, background: bg }}>
                  {mark === 'cash' ? <Banknote size={16} /> : mark === 'more' ? <MoreHorizontal size={16} /> : mark}
                </span>
                <span className="grow"><b>{name}</b>{sub && <small className="muted">{sub}</small>}</span>
                <span className="ks-check">{on && <Check size={13} strokeWidth={3} />}</span>
              </button>
            );
          })}
        </div>
      )}
      {noteOpen ? (
        <textarea className="ks-in" rows={2} autoFocus placeholder="e.g. Send a photo of the payment slip" value={note} onChange={(e) => setNote(e.target.value)} />
      ) : (
        <button className="bluelink" onClick={() => setNoteOpen(true)}><Plus size={13} /> Add a note for customers</button>
      )}
      <div className="ks-card">
        <div className="row"><Truck size={18} /><span className="grow"><b>Cash on delivery</b><small className="muted">{delivery?.cod ? 'On' : 'Not set yet'}</small></span></div>
        <button className="bluelink" style={{ margin: '10px 0 0' }} onClick={() => openDelivery({ methods, note })}><ArrowRight size={13} /> Set it in Delivery fee</button>
      </div>
    </KSheet>
  );
}

/* ---------- 2. Delivery fee ---------- */

const MODES = [
  ['same', 'Same fee for every order', 'e.g. $2 for every order'],
  ['items', 'By number of items', 'e.g. 1 item $2 · 2 items $1 · 3+ free'],
  ['free', 'Free delivery', 'Customers never pay for delivery'],
  ['over', 'Free over an amount', 'e.g. free over $30, otherwise $2'],
  ['tell', 'I tell each customer', 'The AI says you will confirm the fee'],
];
const AREAS = ['Phnom Penh', 'Provinces', 'Other area'];

function DeliverySheet({ init, onClose, onSave }) {
  const [v, setV] = useState({ deliver: true, mode: 'same', fee: '', i1: '', i2: '', over: '', otherwise: '', cod: false, areas: {}, courier: '', ...(init || {}) });
  const up = (p) => setV({ ...v, ...p });
  const ready = !v.deliver || {
    same: v.fee !== '', items: v.i1 !== '' && v.i2 !== '', free: true, over: v.over !== '' && v.otherwise !== '', tell: true,
  }[v.mode];
  const pays = { same: money(v.fee), items: `${money(v.i1)} / ${money(v.i2)} / free`, free: 'Free', over: `${money(v.otherwise)}, free over ${money(v.over)}`, tell: 'You confirm' }[v.mode];

  return (
    <KSheet title="Delivery fee" onClose={() => onClose(v)} hint="Fill in the fee to save" canSave={ready} onSave={() => onSave(v)}>
      <p className="ks-lbl" style={{ marginTop: 0 }}>Do you deliver?</p>
      <div className="seg">
        <button className={v.deliver ? 'on' : ''} onClick={() => up({ deliver: true })}><Truck size={14} /> Yes, I deliver</button>
        <button className={!v.deliver ? 'on' : ''} onClick={() => up({ deliver: false })}><Store size={14} /> Pickup only</button>
      </div>

      {!v.deliver ? (
        <p className="ks-sub" style={{ marginTop: 14 }}>The AI tells customers to pick up their order at your shop.</p>
      ) : (
        <>
          <p className="ks-lbl">How do you charge delivery?</p>
          {MODES.map(([k, t, d]) => {
            const sel = v.mode === k;
            return (
              <div key={k} className={`ks-mode ${sel ? 'sel' : ''}`}>
                <button className="ks-mrow" onClick={() => up({ mode: k })}>
                  <span className="grow"><b>{t}</b><small className="muted">{d}</small></span>
                  {sel && <span className="ks-check on"><Check size={13} strokeWidth={3} /></span>}
                </button>
                {sel && k === 'same' && <MoneyRow label="Fee per order" value={v.fee} onChange={(x) => up({ fee: x })} />}
                {sel && k === 'items' && (<><MoneyRow label="1 item" value={v.i1} onChange={(x) => up({ i1: x })} /><MoneyRow label="2 items" value={v.i2} onChange={(x) => up({ i2: x })} /><p className="ks-fine">3 or more items: free</p></>)}
                {sel && k === 'over' && (<><MoneyRow label="Free over" value={v.over} onChange={(x) => up({ over: x })} /><MoneyRow label="Otherwise" value={v.otherwise} onChange={(x) => up({ otherwise: x })} /></>)}
                {sel && (
                  <div className="ks-pays">
                    <b><CalendarDays size={14} /> What a customer pays</b>
                    <div className="row between"><span>Any order</span><span className="muted">Delivery cost <b>{pays}</b></span></div>
                    <small className="muted">The AI adds this to the price of the items and says the total.</small>
                  </div>
                )}
              </div>
            );
          })}

          <button className={`ks-opt ks-cod ${v.cod ? 'on' : ''}`} onClick={() => up({ cod: !v.cod })}>
            <span className="grow"><b>Cash on delivery</b><small className="muted">Customers can pay the courier when the order arrives.</small></span>
            <span className="ks-check">{v.cod && <Check size={13} strokeWidth={3} />}</span>
          </button>
          {!v.cod && <p className="ks-fine">Not set yet. The AI asks you when a customer asks.</p>}

          <p className="ks-lbl">Different fee for some areas?</p>
          <div className="tagwrap">
            {AREAS.map((a) => (a in v.areas ? null : <button key={a} className="ptag" onClick={() => up({ areas: { ...v.areas, [a]: '' } })}><Plus size={12} /> {a}</button>))}
          </div>
          {Object.keys(v.areas).map((a) => (
            <MoneyRow key={a} label={a} value={v.areas[a]} onChange={(x) => up({ areas: { ...v.areas, [a]: x } })}
              onRemove={() => { const n = { ...v.areas }; delete n[a]; up({ areas: n }); }} />
          ))}
          <button className="bluelink"><Plus size={13} /> Free delivery for some products</button>

          <p className="ks-lbl">Couriers and delivery time (optional)</p>
          <input className="sel" style={{ color: 'var(--ink)' }} placeholder="e.g. J&T or VET, same day in Phnom Penh" value={v.courier} onChange={(e) => up({ courier: e.target.value })} />
        </>
      )}
    </KSheet>
  );
}

function MoneyRow({ label, value, onChange, onRemove }) {
  return (
    <div className="ks-money">
      <span className="grow">{label}</span>
      <label className="ks-$"><span>$</span><input inputMode="decimal" value={value} onChange={(e) => onChange(num(e.target.value))} /></label>
      {onRemove && <button className="pdel" onClick={onRemove} aria-label={`Remove ${label}`}><Trash2 size={15} /></button>}
    </div>
  );
}

/* ---------- 3. Add branch (Location) ---------- */

function BranchSheet({ init, k, onClose, onSave, open }) {
  const [v, setV] = useState({ name: 'Main shop', address: '', map: '', ...(init || {}) });
  const up = (p) => setV({ ...v, ...p });
  return (
    <KSheet compact title="Add branch" onClose={() => onClose(v)} hint="Add the address to save" canSave={v.name.trim() && v.address.trim()} onSave={() => onSave(v)}>
      <p className="ks-lbl" style={{ marginTop: 0 }}>Branch name</p>
      <input className="ks-in" value={v.name} onChange={(e) => up({ name: e.target.value })} />
      <p className="ks-lbl">Address</p>
      <input className="ks-in" placeholder="e.g. Street 150, behind Santhormok school" value={v.address} onChange={(e) => up({ address: e.target.value })} />
      <p className="ks-lbl">Map link</p>
      <input className="ks-in" placeholder="https://maps.app.goo.gl/..." value={v.map} onChange={(e) => up({ map: e.target.value })} />
      <LinkRow icon={Phone} label="Contacts" value={summarize('contacts', k.contacts)} onAdd={() => open('contacts', v)} />
      <LinkRow icon={Clock} label="Opening hours" value={summarize('hours', k.hours)} onAdd={() => open('hours', v)} />
    </KSheet>
  );
}

const LinkRow = ({ icon: I, label, value, onAdd }) => (
  <div className="bp-fact">
    <span className="lic"><I size={15} /></span>
    <span className="grow"><small className="muted">{label}</small><span className={`bp-v ${value ? '' : 'muted'}`}>{value || 'Not added yet'}</span></span>
    <button className="addlink" onClick={onAdd}>{value ? 'Edit' : 'Add'}</button>
  </div>
);

/* ---------- 4. Opening hours ---------- */

function hoursAnswer(v, now = new Date()) {
  const day = DAYS[(now.getDay() + 6) % 7];
  if (v.closed.includes(day)) return `Sorry, we’re closed on ${DAY_FULL[now.getDay()]}s.`;
  if (v.allDay) return 'Yes, we’re open 24 hours.';
  if (!v.from || !v.to) return null;
  const mins = now.getHours() * 60 + now.getMinutes();
  const [fh, fm] = v.from.split(':').map(Number);
  const [th, tm] = v.to.split(':').map(Number);
  const f = fh * 60 + fm;
  let t = th * 60 + tm;
  if (t <= f) t += 24 * 60; // past midnight
  const open = (mins >= f && mins < t) || (mins + 1440 >= f && mins + 1440 < t);
  return open ? `Yes, we’re open until ${v.to}.` : `Sorry, we’re closed now. We open at ${v.from}.`;
}

function HoursSheet({ init, onClose, onSave }) {
  const [v, setV] = useState({ from: '', to: '', allDay: false, closed: [], breakOn: false, bFrom: '', bTo: '', holidays: '', ...(init || {}) });
  const up = (p) => setV({ ...v, ...p });
  const now = new Date();
  const stamp = `${DAY_FULL[now.getDay()]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const answer = hoursAnswer(v, now);
  const ready = v.allDay || (v.from && v.to);

  return (
    <KSheet title="Opening hours" sub="The AI answers “Are you open now?” from these hours." onClose={() => onClose(v)}
      hint="Pick your opening hours to save" canSave={ready} onSave={() => onSave(v)}>
      <p className="ks-lbl" style={{ marginTop: 0 }}>Open every day</p>
      {!v.allDay && (
        <div className="ks-times">
          <label className="ks-time"><Clock size={15} /><input type="time" value={v.from} onChange={(e) => up({ from: e.target.value })} aria-label="Opens at" /></label>
          <small className="muted">to</small>
          <label className="ks-time"><Clock size={15} /><input type="time" value={v.to} onChange={(e) => up({ to: e.target.value })} aria-label="Closes at" /></label>
        </div>
      )}
      {v.breakOn && !v.allDay && (
        <div className="ks-times" style={{ marginTop: 8 }}>
          <label className="ks-time"><small>Break</small><input type="time" value={v.bFrom} onChange={(e) => up({ bFrom: e.target.value })} aria-label="Break starts" /></label>
          <small className="muted">to</small>
          <label className="ks-time"><input type="time" value={v.bTo} onChange={(e) => up({ bTo: e.target.value })} aria-label="Break ends" /></label>
        </div>
      )}
      <div className="tagwrap" style={{ marginTop: 10 }}>
        {!v.allDay && <button className={`ptag ${v.breakOn ? 'on' : ''}`} onClick={() => up({ breakOn: !v.breakOn })}>{v.breakOn ? <Check size={12} /> : <Plus size={12} />} Add a break</button>}
        <button className={`ptag ${v.allDay ? 'on' : ''}`} onClick={() => up({ allDay: !v.allDay })}>Open 24 hours</button>
      </div>

      <p className="ks-lbl">Closed on</p>
      <div className="tagwrap">
        {DAYS.map((d) => <button key={d} className={`ptag ks-day ${v.closed.includes(d) ? 'closed' : ''}`} onClick={() => up({ closed: v.closed.includes(d) ? v.closed.filter((x) => x !== d) : [...v.closed, d] })}>{d}</button>)}
      </div>
      <p className="ks-fine"><Info size={12} /> Tap a day to close it.</p>
      <button className="bluelink"><Plus size={13} /> Different hours on some days</button>

      <p className="ks-lbl">Holidays (optional)</p>
      <input className="ks-in" placeholder="e.g. Closed for Khmer New Year" value={v.holidays} onChange={(e) => up({ holidays: e.target.value })} />

      <div className="ks-preview">
        <small><CalendarDays size={13} /> If a customer asks now ({stamp})</small>
        <b>{answer || 'Pick your hours to see the answer'}</b>
      </div>
      <p className="ks-fine"><Info size={12} /> Open past midnight? Pick a closing time after 00:00.</p>
    </KSheet>
  );
}

/* ---------- 5. Contacts ---------- */

const CONTACT_TYPES = [
  ['Phone', Phone, '012 345 678', 'tel'],
  ['Telegram', Send, '@yourshop', 'text'],
  ['Instagram', 'ig', '@yourshop', 'text'],
  ['Email', Mail, 'shop@email.com', 'email'],
  ['Facebook', 'fb', 'facebook.com/yourshop', 'text'],
];

function ContactsSheet({ init, onClose, onSave }) {
  const [list, setList] = useState(init?.list || []);
  const add = (type) => setList([...list, { id: Date.now(), type, value: '' }]);
  const edit = (id, value) => setList(list.map((c) => (c.id === id ? { ...c, value } : c)));
  const tidy = (id) => setList(list.map((c) => (c.id === id && c.type === 'Phone' ? { ...c, value: tidyPhone(c.value) } : c)));
  const ready = list.some((c) => c.value.trim());
  const icon = (t, size = 15) => {
    const [, I] = CONTACT_TYPES.find(([n]) => n === t);
    return I === 'ig' ? <Brand name="Instagram" size={size} /> : I === 'fb' ? <Brand name="Facebook" size={size} /> : <I size={size} />;
  };

  return (
    <KSheet title="Contacts" sub="Customers get these when they ask how to reach you." onClose={() => onClose({ list })}
      hint="Add a contact to save" canSave={ready} onSave={() => onSave({ list: list.filter((c) => c.value.trim()).map((c) => ({ ...c, value: c.type === 'Phone' ? tidyPhone(c.value) : c.value.trim() })) })}>
      {list.map((c) => {
        const [, , ph, type] = CONTACT_TYPES.find(([n]) => n === c.type);
        return (
          <div key={c.id} className="ks-contact">
            <span className="lic">{icon(c.type)}</span>
            <input className="ks-in grow" autoFocus={!c.value} type={type === 'email' ? 'email' : 'text'} inputMode={type === 'tel' ? 'tel' : undefined}
              placeholder={ph} value={c.value} onChange={(e) => edit(c.id, e.target.value)} onBlur={() => tidy(c.id)} aria-label={c.type} />
            <button className="pdel" onClick={() => setList(list.filter((x) => x.id !== c.id))} aria-label={`Remove ${c.type}`}><Trash2 size={15} /></button>
          </div>
        );
      })}
      <p className="ks-lbl" style={{ marginTop: list.length ? 16 : 0 }}>Add how customers reach you</p>
      <div className="tagwrap">
        {CONTACT_TYPES.map(([t]) => <button key={t} className="ptag" onClick={() => add(t)}>{icon(t, 14)} {t}</button>)}
      </div>
      <p className="ks-fine"><Info size={12} /> Type numbers any way you like, with Khmer or English digits. We tidy them, e.g. ០១២៣៤៥៦៧៨ → 012 345 678.</p>
    </KSheet>
  );
}

/* ---------- tiles inside the checklist step + sheet router ---------- */

const TILES = [
  ['pay', 'Prices', Tag], ['delivery', 'Delivery & pay on arrival', Truck], ['branch', 'Location', MapPin],
];
const LATER = [['qr', 'QR code', QrCode], ['hours', 'Hours', Clock], ['contacts', 'Contacts', Phone]];

export function KnowledgeTiles({ s, open }) {
  const [more, setMore] = useState(false);
  const k = s.knowledge || {};
  const Tile = ([key, label, I]) => {
    const dataKey = key === 'qr' ? 'pay' : key;
    const done = !!k[dataKey] && (key !== 'qr' || k.pay?.methods.includes('KHQR (any bank)'));
    return (
      <button key={key} className={`ktile ${done ? 'done' : ''}`} onClick={() => open(key)}>
        {done ? <span className="ktick"><Check size={11} strokeWidth={3} /></span> : null}
        <I size={17} color="#1f4fe6" /><span>{label}</span>
      </button>
    );
  };
  return (
    <>
      <div className="know3">{TILES.map(Tile)}</div>
      <button className="later" onClick={() => setMore(!more)}>Later is fine: QR code, hours, contacts {more ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>
      {more && <div className="know3" style={{ marginTop: 10 }}>{LATER.map(Tile)}</div>}
    </>
  );
}

export function KnowledgeSheets({ s, set, sheet, setSheet }) {
  const k = s.knowledge || {};
  const drafts = s.kDrafts || {};
  if (!sheet) return null;
  const key = sheet.key === 'qr' ? 'pay' : sheet.key;
  const init = drafts[key] || k[key];

  const close = (value) => {
    const changed = JSON.stringify(value) !== JSON.stringify(k[key] || null) && value && hasContent(key, value);
    if (changed) { set({ kDrafts: { ...drafts, [key]: value }, toast: 'Kept for later on this phone' }); track('knowledge_draft_kept', { key }); }
    setSheet(sheet.back || null);
  };
  const save = (value) => {
    const knowledge = { ...k, [key]: value };
    const nd = { ...drafts }; delete nd[key];
    const facts = { ...s.facts };
    if (key === 'delivery') facts.delivery = summarize('delivery', value);
    if (key === 'branch') facts.location = summarize('branch', value);
    if (key === 'pay') facts.payment = summarize('pay', value);
    const needed = K_NEEDED.filter((x) => knowledge[x]).length;
    set({
      knowledge, kDrafts: nd, facts,
      steps: needed === 3 ? { ...s.steps, knowledge: true } : s.steps,
      toast: needed === 3 && !s.steps.knowledge ? 'Shop knowledge done' : 'Saved',
    });
    track('knowledge_saved', { key, needed });
    if (needed === 3 && !s.steps.knowledge) track('step_completed', { step: 'knowledge' });
    setSheet(sheet.back || null);
  };
  // Open another sheet from this one, and come back here afterwards.
  const jump = (to, current) => {
    set({ kDrafts: { ...drafts, [key]: current } });
    setSheet({ key: to, back: { key: sheet.key } });
  };

  const common = { key: sheet.key + JSON.stringify(init || {}).length, init, onClose: close, onSave: save };
  switch (sheet.key) {
    case 'pay': case 'qr': return <PaySheet {...common} delivery={k.delivery} openDelivery={(cur) => jump('delivery', cur)} />;
    case 'delivery': return <DeliverySheet {...common} />;
    case 'branch': return <BranchSheet {...common} k={k} open={jump} />;
    case 'hours': return <HoursSheet {...common} />;
    case 'contacts': return <ContactsSheet {...common} />;
    default: return null;
  }
}

function hasContent(key, v) {
  if (key === 'pay') return v.methods.length || v.note;
  if (key === 'delivery') return !v.deliver || v.fee || v.i1 || v.over || v.cod || v.courier || Object.keys(v.areas).length || v.mode !== 'same';
  if (key === 'branch') return v.address || v.map || v.name !== 'Main shop';
  if (key === 'hours') return v.from || v.to || v.allDay || v.closed.length || v.holidays;
  if (key === 'contacts') return v.list.some((c) => c.value);
  return false;
}
