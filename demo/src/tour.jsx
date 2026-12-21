import React, { useState, useEffect, useLayoutEffect } from 'react';
import { ArrowRight, Hand } from 'lucide-react';
import './tour.css';

/* ---------- example product the tour fills in ---------- */

export const EXAMPLE_PRODUCT = {
  title: 'Khmer Silk Scarf',
  desc: 'Soft hand-woven silk from Takeo. 180 × 70 cm. Gentle hand wash.',
  category: 'Fashion',
  sub: 'Scarves',
  condition: 'New',
  brand: 'Yijia',
  tags: ['New arrival', 'Khmer', 'Handmade'],
  price: '12.00',
  stock: 20,
  colors: ['Navy', 'Red'],
  sizes: [],
  example: true,
};

export const ProductArt = ({ size = 64, radius = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ borderRadius: radius, flex: 'none' }} aria-label="Silk scarf photo">
    <rect width="64" height="64" fill="#f3ece2" />
    <path d="M6 18c10-6 22 6 32 0s16-4 20 0v12c-4-4-10-6-20 0s-22-6-32 0z" fill="#1e2a5a" />
    <path d="M6 30c10-6 22 6 32 0s16-4 20 0v6c-4-4-10-6-20 0s-22-6-32 0z" fill="#e5383b" />
    <path d="M6 36c10-6 22 6 32 0s16-4 20 0v12c-4-4-10-6-20 0s-22-6-32 0z" fill="#1e2a5a" />
    <g fill="#e8b64c">{[12, 22, 32, 42, 52].map((x) => <circle key={x} cx={x} cy={x % 20 === 12 ? 25 : 23} r="1.6" />)}</g>
    <g stroke="#e8b64c" strokeWidth="1">{[14, 24, 34, 44].map((x) => <path key={x} d={`M${x} 44l3-3 3 3-3 3z`} fill="none" />)}</g>
    <path d="M10 50v8M16 51v8M22 52v7M46 52v7M52 51v8M58 50v8" stroke="#1e2a5a" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* ---------- tour steps ----------
   action: true  → the user must tap the highlighted element (the step advances when the app reaches `until`)
   action: false → info step with a Next button                                                          */

export const TOUR = [
  { target: 'tab-products', screen: 'home', title: 'Tap Products', body: 'Your shop’s items live here.', action: true, place: 'above' },
  { target: 'add-example', screen: 'products', title: 'Tap “Try an example”', body: 'We fill in a sample product for you.', action: true },
  { target: 'np-example', screen: 'newproduct', title: 'Photo and name', body: 'AI filled these in. Change anything you like.' },
  { target: 'np-price', screen: 'newproduct', title: 'Set price and stock', body: 'Your AI quotes these to customers. Only the price is up to you.' },
  { target: 'np-create', screen: 'newproduct', title: 'Tap Create', body: 'Your product goes live and your AI can start quoting it.', action: true, place: 'above' },
  { target: 'product-0', screen: 'products', title: 'Your first product is live 🎉', body: 'Next, see how your AI uses it to answer a customer.' },
  { target: 'tab-inbox', screen: 'products', title: 'Tap Inbox', body: 'Customer chats arrive here.', action: true, place: 'above' },
  { target: 'chat-sample', screen: 'inbox', title: 'Open the sample chat', body: 'A pretend customer is asking about your product.', action: true },
  { target: 'ai-send', screen: 'convo', title: 'Your AI wrote a reply', body: 'It used your price and stock. Tap Send to approve it.', action: true },
  { target: 'sim-done', screen: 'convo', title: 'That’s the AI reply loop', body: 'Customer asks, AI drafts, you approve. Later, turn on AI replies and it sends the easy ones for you.', last: true, place: 'above' },
];

/* ---------- spotlight overlay ---------- */

const PAD = 6;

function useTargetRect(target) {
  const [rect, setRect] = useState(null);
  useLayoutEffect(() => {
    let alive = true;
    let scrolled = false;
    const measure = () => {
      if (!alive) return;
      const phone = document.querySelector('.phone');
      const el = phone?.querySelector(`[data-tour="${target}"]`);
      if (!el || !phone) { setRect(null); return; }
      if (!scrolled) { el.scrollIntoView({ block: 'nearest' }); scrolled = true; }
      const p = phone.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const next = { x: r.left - p.left - PAD, y: r.top - p.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2, ph: p.height, pw: p.width };
      setRect((old) => (old && Math.abs(old.x - next.x) < 0.5 && Math.abs(old.y - next.y) < 0.5 && Math.abs(old.w - next.w) < 0.5 && Math.abs(old.h - next.h) < 0.5 ? old : next));
    };
    // Re-measure while screens animate in, sheets slide and content scrolls.
    const id = setInterval(measure, 120);
    measure();
    return () => { alive = false; clearInterval(id); };
  }, [target]);
  return rect;
}

export function Spotlight({ index, onNext, onSkip }) {
  const step = TOUR[index];
  const rect = useTargetRect(step.target);
  if (!rect) return <div className="tour-block"><button className="tour-skip late" onClick={onSkip}>Skip tour</button></div>;

  const { x, y, w, h, ph, pw } = rect;
  const below = step.place !== 'above' && y + h + 190 < ph;
  const tipStyle = below ? { top: y + h + 14 } : { bottom: ph - y + 14 };
  const arrowLeft = Math.min(Math.max(x + w / 2 - 16, 24), pw - 40);
  const radius = Math.min(22, h / 2);

  return (
    <div className="tour" aria-live="polite">
      {/* four blockers around the hole: taps outside the target do nothing */}
      <div className="tour-shade" style={{ left: 0, top: 0, right: 0, height: Math.max(0, y) }} />
      <div className="tour-shade" style={{ left: 0, top: y + h, right: 0, bottom: 0 }} />
      <div className="tour-shade" style={{ left: 0, top: y, width: Math.max(0, x), height: h }} />
      <div className="tour-shade" style={{ left: x + w, top: y, right: 0, height: h }} />
      {!step.action && <div className="tour-shade clear" style={{ left: x, top: y, width: w, height: h }} />}

      <div className={`tour-hole ${step.action ? 'pulse' : ''}`} style={{ left: x, top: y, width: w, height: h, borderRadius: radius }} />
      <span className="tour-num" style={{ left: Math.max(4, x - 10), top: Math.max(4, y - 10) }}>{index + 1}</span>
      {step.action && <Hand className="tour-hand" size={26} style={{ left: x + w * 0.78 - 6, top: y + h * 0.55 }} />}

      <div className={`tour-tip ${below ? 'below' : 'above'}`} style={tipStyle} key={index}>
        <i className="tour-arrow" style={{ left: arrowLeft }} />
        <div className="row between">
          <span className="tour-count">{index + 1} of {TOUR.length}</span>
          {!step.last && <button className="tour-skip" onClick={onSkip}>Skip tour</button>}
        </div>
        <b>{step.title}</b>
        <p>{step.body}</p>
        <div className="tour-dots">{TOUR.map((_, i) => <i key={i} className={i < index ? 'done' : i === index ? 'cur' : ''} />)}</div>
        {!step.action && (
          <button className="btn blue tour-next" onClick={onNext}>{step.last ? 'Finish' : 'Next'} {!step.last && <ArrowRight size={15} />}</button>
        )}
      </div>
    </div>
  );
}
