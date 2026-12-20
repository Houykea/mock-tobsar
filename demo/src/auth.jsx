import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Check, X, Lock, Loader2, Smartphone, ChevronLeft, Bot } from 'lucide-react';
import { Brand } from './ui.jsx';
import { track } from './analytics.js';
import './auth.css';

/* ---------- logos not covered by <Brand> ---------- */

export const GoogleLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

export const AppleLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.2 3-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.6-1-2.6-4.2zM14 5.2c.7-.8 1.2-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4z" />
  </svg>
);

export const TobSarMark = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id="tsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b6cff" /><stop offset="1" stopColor="#1638c4" /></linearGradient></defs>
    <rect width="64" height="64" rx="18" fill="url(#tsg)" />
    <path d="M18 20h28a4 4 0 014 4v14a4 4 0 01-4 4H30l-8 6v-6h-4a4 4 0 01-4-4V24a4 4 0 014-4z" fill="#fff" />
    <path d="M32 25l1.6 3.6L37 30l-3.4 1.4L32 35l-1.6-3.6L27 30l3.4-1.4z" fill="#1f4fe6" />
  </svg>
);

/* ---------- welcome + sign in (one screen) ---------- */

export function AuthScreen({ onDone }) {
  const [provider, setProvider] = useState(null);
  useEffect(() => { track('auth_viewed'); }, []);

  const pick = (p) => { track('auth_provider_tapped', { provider: p }); setProvider(p); };

  return (
    <div className="auth">
      <div className="au-hero">
        <img className="au-logo" src="/tobsar-logo.png" alt="TobSar logo" width="120" height="120" />
        <h1>TobSar</h1>
        <p>Your AI shop assistant</p>
      </div>

      <div className="au-actions">
        <button className="au-btn fb" onClick={() => pick('Facebook')}>
          <Brand name="Facebook" size={22} /> <span>Continue with Facebook</span>
        </button>
        <button className="au-btn ig" onClick={() => pick('Instagram')}>
          <Brand name="Instagram" size={22} /> <span>Continue with Instagram</span>
        </button>
        <button className="au-btn tg" onClick={() => pick('Telegram')}>
          <Brand name="Telegram" size={22} /> <span>Continue with Telegram</span>
        </button>

        <div className="au-or"><i /> or <i /></div>
        <div className="au-row">
          <button className="au-sm" onClick={() => pick('Google')} aria-label="Continue with Google"><GoogleLogo /> Google</button>
          <button className="au-sm" onClick={() => pick('Apple')} aria-label="Continue with Apple"><AppleLogo /> Apple</button>
          <button className="au-sm" onClick={() => pick('Phone')} aria-label="Continue with phone number"><Smartphone size={19} /> Phone</button>
        </div>
        <p className="au-legal">New or returning, it’s the same button. By continuing you agree to our <u>Terms</u> and <u>Privacy</u>.</p>
      </div>

      {provider && (
        <ProviderSheet provider={provider}
          onCancel={() => { track('auth_cancelled', { provider }); setProvider(null); }}
          onDone={(result) => { track('auth_completed', { provider, channels: result.channels.join('+') || 'none' }); onDone({ provider, ...result }); }} />
      )}
    </div>
  );
}

/* ---------- provider login sheets (simulated) ---------- */

function ProviderSheet({ provider, onCancel, onDone }) {
  const [stage, setStage] = useState('consent');
  const [fbPage, setFbPage] = useState(true);
  const [fbIg, setFbIg] = useState(true);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);

  const finish = (channels, ms = 1200) => {
    setStage('working');
    t.current = setTimeout(() => onDone({ channels, name: 'Yijia' }), ms);
  };

  const sendCode = () => {
    setStage('code');
    t.current = setTimeout(() => setCode('482913'), 1100); // simulates SMS autofill
  };

  return (
    <>
      <div className="scrim" style={{ zIndex: 40 }} onClick={stage === 'working' ? undefined : onCancel} />
      <div className="bsheet au-sheet">
        <span className="handle" />
        {stage !== 'working' && <button className="bs-x" onClick={onCancel} aria-label="Close"><X size={18} /></button>}

        {stage === 'working' && (
          <div className="cs-wait">
            <Loader2 size={30} className="spin" color="#1f4fe6" />
            <b>Setting up your shop…</b>
            <small className="muted">A few seconds</small>
          </div>
        )}

        {provider === 'Facebook' && stage === 'consent' && (
          <>
            <Brand name="Facebook" size={44} />
            <h3>Continue as Yijia</h3>
            <p className="au-sub">Pick what your AI can reply to</p>
            <label className="cs-pick">
              <input type="checkbox" checked={fbPage} onChange={(e) => setFbPage(e.target.checked)} />
              <Brand name="Facebook" size={28} /><span className="grow"><b>Yijia Shop</b><small className="muted">Facebook Page · Messenger</small></span>
            </label>
            <label className="cs-pick">
              <input type="checkbox" checked={fbIg} onChange={(e) => setFbIg(e.target.checked)} />
              <Brand name="Instagram" size={28} /><span className="grow"><b>@yijia.shop</b><small className="muted">Linked Instagram · DMs</small></span>
            </label>
            <button className="btn blue big fbblue" onClick={() => finish([fbPage && 'Facebook', fbIg && 'Instagram'].filter(Boolean))}>Continue</button>
            <p className="au-safe"><Lock size={11} /> We never post or message without your OK</p>
          </>
        )}

        {provider === 'Instagram' && stage === 'consent' && (
          <>
            <Brand name="Instagram" size={44} />
            <h3>Log in as @yijia.shop</h3>
            <p className="au-sub">Professional account</p>
            <ul className="au-perm">
              <li><Check size={14} /> Sign in to TobSar</li>
              <li><Check size={14} /> Let AI reply to your DMs</li>
            </ul>
            <button className="btn blue big igbtn" onClick={() => finish(['Instagram'])}>Allow</button>
            <p className="au-safe"><Lock size={11} /> We never post or message without your OK</p>
          </>
        )}

        {provider === 'Telegram' && stage === 'consent' && (
          <>
            <Brand name="Telegram" size={44} />
            <h3>Log in as Yijia</h3>
            <p className="au-sub">+855 •• ••• 123</p>
            <button className="btn blue big tgbtn" onClick={() => setStage('tgbot')}>Confirm</button>
          </>
        )}
        {provider === 'Telegram' && stage === 'tgbot' && (
          <>
            <span className="au-ic"><Bot size={24} /></span>
            <h3>Let AI reply on Telegram?</h3>
            <p className="au-sub">Adds TobSar to Telegram Business → Chatbots. One tap.</p>
            <button className="btn blue big tgbtn" onClick={() => finish(['Telegram'], 1500)}>Add TobSar bot</button>
            <button className="cs-cancel" onClick={() => finish([])}>Later</button>
          </>
        )}

        {provider === 'Google' && stage === 'consent' && (
          <>
            <GoogleLogo size={40} />
            <h3>Choose an account</h3>
            <button className="au-acct" onClick={() => finish([])}>
              <span className="avatar sm" /><span className="grow"><b>Yijia</b><small className="muted">yijia.shop@gmail.com</small></span>
            </button>
            <button className="au-acct ghost" onClick={() => finish([])}>Use another account</button>
          </>
        )}

        {provider === 'Apple' && stage === 'consent' && (
          <>
            <span className="au-ic dark"><AppleLogo size={26} /></span>
            <h3>Sign in with Apple</h3>
            <p className="au-sub">Share only your name. Hide your email if you like.</p>
            <button className="btn big au-applebtn" onClick={() => finish([])}><AppleLogo size={18} /> Continue</button>
          </>
        )}

        {provider === 'Phone' && stage === 'consent' && (
          <>
            <span className="au-ic"><Smartphone size={24} /></span>
            <h3>Your phone number</h3>
            <div className="au-phone"><span>🇰🇭 +855</span><input autoFocus inputMode="tel" placeholder="12 345 678" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, ''))} /></div>
            <button className="btn blue big" disabled={phone.replace(/\D/g, '').length < 8} onClick={sendCode}>Send code</button>
          </>
        )}
        {provider === 'Phone' && stage === 'code' && (
          <>
            <button className="au-back" onClick={() => { setStage('consent'); setCode(''); }} aria-label="Back"><ChevronLeft size={18} /></button>
            <span className="au-ic"><Smartphone size={24} /></span>
            <h3>Enter the code</h3>
            <p className="au-sub">Sent to +855 {phone}</p>
            <div className="au-code">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={code[i] ? 'f' : ''}>{code[i] || ''}</span>)}</div>
            <button className="btn blue big" disabled={code.length < 6} onClick={() => finish([])}>Verify</button>
          </>
        )}
      </div>
    </>
  );
}
