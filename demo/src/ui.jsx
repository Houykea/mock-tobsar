import React from 'react';
import { ChevronLeft, X } from 'lucide-react';

export const Brand = ({ name, size = 34 }) => {
  const s = { width: size, height: size };
  if (name === 'Facebook')
    return <svg {...s} viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#1877F2" /><path d="M24.5 23.2l.8-5.2h-5v-3.4c0-1.4.7-2.8 2.9-2.8h2.3V7.4s-2-.4-4-.4c-4.1 0-6.8 2.5-6.8 7v4h-4.5v5.2h4.5V36h5.6V23.2z" fill="#fff" /></svg>;
  if (name === 'Telegram')
    return <svg {...s} viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#2AABEE" /><path d="M8.2 17.6l17.4-6.7c.8-.3 1.5.2 1.3 1.4l-3 14c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.5.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2l-10.4 6.5-4.5-1.4c-1-.3-1-1 .3-1.4z" fill="#fff" /></svg>;
  if (name === 'Instagram')
    return <svg {...s} viewBox="0 0 36 36"><defs><radialGradient id="ig" cx="30%" cy="107%" r="150%"><stop offset="0" stopColor="#fdf497" /><stop offset=".05" stopColor="#fdf497" /><stop offset=".45" stopColor="#fd5949" /><stop offset=".6" stopColor="#d6249f" /><stop offset=".9" stopColor="#285AEB" /></radialGradient></defs><rect width="36" height="36" rx="9" fill="url(#ig)" /><rect x="8" y="8" width="20" height="20" rx="6" fill="none" stroke="#fff" strokeWidth="2.4" /><circle cx="18" cy="18" r="4.6" fill="none" stroke="#fff" strokeWidth="2.4" /><circle cx="24" cy="12" r="1.4" fill="#fff" /></svg>;
  if (name === 'TikTok')
    return <svg {...s} viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#000" /><path d="M20.2 9h3c.2 2.1 1.6 3.6 3.6 3.8v3a7 7 0 01-3.6-1.1v6.1a5.6 5.6 0 11-5.6-5.6c.3 0 .6 0 .9.1v3.1a2.6 2.6 0 102 2.5V9z" fill="#fff" /></svg>;
  return null;
};

export const Toggle = ({ on, onChange, variant }) => (
  <button className={`toggle ${on ? 'on' : ''} ${variant || ''}`} onClick={() => onChange(!on)} aria-pressed={on}><i /></button>
);

export function Header({ title, onBack, backIcon = 'back', right, align = 'center', white }) {
  return (
    <div className={`hdr ${align} ${white ? 'white' : ''}`}>
      {onBack && (
        <button className="rbtn" onClick={onBack} aria-label={backIcon === 'close' ? 'Close' : 'Back'}>
          {backIcon === 'close' ? <X size={20} /> : <ChevronLeft size={22} />}
        </button>
      )}
      <h1>{title}</h1>
      <div className="hdr-right">{right}</div>
    </div>
  );
}
