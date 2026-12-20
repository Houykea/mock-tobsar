import React, { useState } from 'react';
import {
  Crown, ChevronRight, ChevronDown, Store, Waypoints, Award, Warehouse, Users, BellRing, Sun, ReceiptText,
  ChartSpline, Globe, UserMinus, Headset, Send, ShieldCheck, FileText, ArrowUpRight, Phone, MapPin, Camera,
  Smartphone, Shirt, Sparkle, UtensilsCrossed, House, Gem, Package, Check, TriangleAlert,
} from 'lucide-react';
import { Header, Toggle } from './ui.jsx';
import { track } from './analytics.js';
import './settings.css';

export const SELLS = [
  ['Electronics', Smartphone], ['Fashion', Shirt], ['Beauty', Sparkle], ['Food & drinks', UtensilsCrossed],
  ['Home & living', House], ['Jewellery', Gem], ['Other', Package],
];

export const businessOf = (s) => ({
  name: 'Yijia', sells: 'Electronics', contacts: '', first: '', last: '', email: 'yijia.shop@gmail.com', ...(s.business || {}),
});

const Row = ({ icon: I, title, sub, value, onClick, right, ext, danger }) => (
  <button className={`st-row ${danger ? 'danger' : ''}`} onClick={onClick}>
    <I size={19} className="st-ic" />
    <span className="grow">
      <span className="st-t">{title}</span>
      {sub && <small className="muted">{sub}</small>}
    </span>
    {value && <span className="st-val">{value}</span>}
    {right || (ext ? <ArrowUpRight size={16} color="#8a93a3" /> : <ChevronRight size={17} color="#8a93a3" />)}
  </button>
);

const ToggleRow = ({ icon: I, title, sub, on, onChange }) => (
  <div className="st-row">
    <I size={19} className="st-ic" />
    <span className="grow"><span className="st-t">{title}</span>{sub && <small className="muted">{sub}</small>}</span>
    <Toggle on={on} onChange={onChange} />
  </div>
);

/* ---------- SETTINGS ---------- */

export function Settings({ s, set, push, back, go, toast, onLogout, onDeleteAccount }) {
  const b = businessOf(s);
  const pref = { everyMsg: false, morning: true, checkSale: true, usage: true, lang: 'English', ...(s.prefs || {}) };
  const setPref = (k) => (v) => { set({ prefs: { ...pref, [k]: v } }); track('setting_changed', { setting: k, value: v }); };
  const [sheet, setSheet] = useState(null);

  return (
    <>
      <Header title="Settings" onBack={back} />
      <div className="scroll st">
        <button className="card st-me" onClick={() => push('businessprofile')}>
          <span className="avatar st-av" />
          <span className="grow">
            <span className="name">{[b.first, b.last].filter(Boolean).join(' ') || b.name} <span className="protag"><Crown size={10} fill="currentColor" /> PRO TRIAL</span></span>
            <small className="muted">{b.email}</small>
          </span>
          <ChevronRight size={17} color="#8a93a3" />
        </button>

        <div className="st-sec">This store</div>
        <div className="card st-card">
          <Row icon={Store} title="Store profile" value={b.name} onClick={() => push('businessprofile')} />
          <Row icon={Waypoints} title="Connected channels" value={s.channels?.length ? `${s.channels.length} connected` : null} onClick={() => push('channels')} />
        </div>

        <div className="st-sec">Business</div>
        <div className="card st-card">
          <Row icon={Award} title="Plan" sub="Trial ends today" onClick={() => toast('Plans are coming soon')} />
          <Row icon={Warehouse} title="Stores" onClick={() => toast('You have 1 store')} />
          <Row icon={Users} title="Team" onClick={() => toast('Invite your team soon')} />
        </div>

        <div className="st-sec">Notifications</div>
        <div className="card st-card">
          <ToggleRow icon={BellRing} title="Every customer message" sub="A notification for each message, like Telegram. Off: only when your AI needs you." on={pref.everyMsg} onChange={setPref('everyMsg')} />
          <ToggleRow icon={Sun} title="Morning summary" sub="Each morning: what your AI did yesterday and who still waits." on={pref.morning} onChange={setPref('morning')} />
        </div>

        <div className="st-sec">Preferences</div>
        <div className="card st-card">
          <ToggleRow icon={ReceiptText} title="Check before recording a sale" sub="Show the items and total to check before each in-store sale is saved." on={pref.checkSale} onChange={setPref('checkSale')} />
          <ToggleRow icon={ChartSpline} title="Allow usage analytics" sub="Helps us see where TobSar is hard to use. Screens are recorded with all text hidden." on={pref.usage} onChange={setPref('usage')} />
          <Row icon={Globe} title="App language" value={<><span className="flag">{pref.lang === 'English' ? '🇬🇧' : '🇰🇭'}</span> {pref.lang}</>} onClick={() => setSheet('lang')} />
        </div>

        <div className="st-sec">Account</div>
        <div className="card st-card">
          <Row icon={UserMinus} title="Delete account" onClick={() => setSheet('delete')} />
        </div>

        <div className="st-sec">About</div>
        <div className="card st-card">
          <Row icon={Headset} title="Help & support" onClick={() => go('inbox')} />
          <Row icon={Send} title="Can’t use the app? Message us on Telegram" ext onClick={() => toast('Opens t.me/tobsar_support')} />
          <Row icon={ShieldCheck} title="Privacy policy" ext onClick={() => toast('Opens the privacy policy')} />
          <Row icon={FileText} title="Terms of service" ext onClick={() => toast('Opens the terms of service')} />
        </div>

        <button className="st-logout" onClick={() => setSheet('logout')}>Log out</button>
        <p className="st-ver">TobSar 1.0.0 (159)</p>
      </div>

      {sheet && (
        <>
          <div className="scrim" style={{ zIndex: 45 }} onClick={() => setSheet(null)} />
          <div className="bsheet" style={{ zIndex: 46 }}>
            <span className="handle" />
            {sheet === 'lang' && (
              <>
                <h3>App language</h3>
                {[['English', '🇬🇧'], ['ខ្មែរ', '🇰🇭']].map(([l, f]) => (
                  <button key={l} className={`st-opt ${pref.lang === l ? 'on' : ''}`} onClick={() => { setPref('lang')(l); setSheet(null); }}>
                    <span className="flag">{f}</span><span className="grow">{l}</span>{pref.lang === l && <Check size={18} />}
                  </button>
                ))}
              </>
            )}
            {sheet === 'logout' && (
              <>
                <h3>Log out?</h3>
                <p className="hs-body">Your shop and AI keep working. Log back in anytime.</p>
                <button className="btn big st-redbtn" onClick={() => { setSheet(null); onLogout(); }}>Log out</button>
                <button className="cs-cancel" onClick={() => setSheet(null)}>Cancel</button>
              </>
            )}
            {sheet === 'delete' && (
              <>
                <span className="st-warn"><TriangleAlert size={24} /></span>
                <h3>Delete your account?</h3>
                <p className="hs-body">This removes your shop, products and chats for good. Your AI stops replying.</p>
                <button className="btn big st-redbtn" onClick={() => { setSheet(null); onDeleteAccount(); }}>Delete account</button>
                <button className="cs-cancel" onClick={() => setSheet(null)}>Keep my account</button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

/* ---------- BUSINESS PROFILE ---------- */

export function BusinessProfile({ s, set, back }) {
  const b = businessOf(s);
  const [f, setF] = useState({ name: b.name, sells: b.sells, contacts: b.contacts, location: s.facts?.location || '', first: b.first, last: b.last });
  const [edit, setEdit] = useState(null);
  const [pick, setPick] = useState(false);
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const dirty = f.name !== b.name || f.sells !== b.sells || f.contacts !== b.contacts || f.location !== (s.facts?.location || '') || f.first !== b.first || f.last !== b.last;
  const valid = f.name.trim().length > 0;
  const SellIcon = (SELLS.find(([n]) => n === f.sells) || SELLS[0])[1];

  const save = () => {
    if (!dirty || !valid) return;
    const { location, ...rest } = f;
    set({ business: { ...b, ...rest, name: rest.name.trim() }, facts: { ...s.facts, location }, toast: 'Business profile saved' });
    track('business_profile_saved');
    back();
  };

  const Fact = ({ k, icon: I, label, ph }) => (
    <div className="bp-fact">
      <span className="lic"><I size={15} /></span>
      {edit === k ? (
        <input autoFocus className="bp-in grow" placeholder={ph} value={f[k]} onChange={up(k)} onBlur={() => setEdit(null)} onKeyDown={(e) => e.key === 'Enter' && setEdit(null)} />
      ) : (
        <span className="grow"><small className="muted">{label}</small><span className={f[k] ? 'bp-v' : 'bp-v muted'}>{f[k] || 'Not added yet'}</span></span>
      )}
      {edit !== k && <button className="addlink" onClick={() => setEdit(k)}>{f[k] ? 'Edit' : 'Add'}</button>}
    </div>
  );

  return (
    <>
      <Header title="Business profile" onBack={back}
        right={<button className={`savebtn ${dirty && valid ? 'ready' : ''}`} onClick={save}>Save</button>} />
      <div className="scroll bp">
        <div className="bp-logo">
          <span className="avatar bp-av" /><span className="bp-cam"><Camera size={13} /></span>
          <button className="bp-change">Change logo</button>
        </div>

        <h3 className="bp-h">Business</h3>
        <label>Business name</label>
        <div className="sel bp-field"><Store size={16} /><input value={f.name} onChange={up('name')} placeholder="Your shop’s name" /></div>
        <label>What you sell</label>
        <button className="sel bp-field" onClick={() => setPick(!pick)}><SellIcon size={16} /><span className="grow" style={{ color: 'var(--ink)', textAlign: 'left' }}>{f.sells}</span><ChevronDown size={16} /></button>
        {pick && (
          <div className="bp-pick">
            {SELLS.map(([n, I]) => (
              <button key={n} className={f.sells === n ? 'on' : ''} onClick={() => { setF({ ...f, sells: n }); setPick(false); }}><I size={15} /> {n}{f.sells === n && <Check size={15} style={{ marginLeft: 'auto' }} />}</button>
            ))}
          </div>
        )}

        <Fact k="contacts" icon={Phone} label="Contacts" ph="e.g. 012 345 678 · Telegram @yijia" />
        <Fact k="location" icon={MapPin} label="Shop location" ph="e.g. Street 271, Toul Kork" />
        <p className="tiny">Your AI gives customers these. They are the same as in Shop knowledge.</p>

        <div className="bp-div" />
        <h3 className="bp-h">Your name</h3>
        <div className="grid2">
          <div><label>First name</label><input className="sel" style={{ color: 'var(--ink)' }} placeholder="First name" value={f.first} onChange={up('first')} /></div>
          <div><label>Last name</label><input className="sel" style={{ color: 'var(--ink)' }} placeholder="Last name" value={f.last} onChange={up('last')} /></div>
        </div>
      </div>
    </>
  );
}
