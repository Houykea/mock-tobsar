import React, { useState, useEffect, useRef } from 'react';
import {
  Bell, Crown, Sparkles, BellOff, X, ChevronRight, ChevronDown, ChevronLeft, ChevronUp, Calendar, House,
  MessageCircle, ShoppingBag, LayoutGrid, Store, Search, Plus, Camera, Link, Info, Trash2, CloudOff, RotateCw,
  ChartLine, Bot, Tv, MessagesSquare, Settings, History, Tag, ImagePlus, Maximize2, Minus, BookOpen,
  SlidersHorizontal, Cloud, CircleCheck, User, Hand, Languages, Smile, MapPin, Truck, CircleHelp, Check, Star,
  Inbox as InboxIcon, MessageSquareReply, ArrowLeftRight,
} from 'lucide-react';

/* ---------- small building blocks ---------- */

const SalesIcon = ({ size = 22, filled }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="3" width="16" height="18" rx="2.5" fill={filled ? 'currentColor' : 'none'} />
    <path d="M14.5 8.5c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.4.8-2.4 1.8 0 2.4 5 1.2 5 3.8 0 1-1.1 1.9-2.6 1.9-1.2 0-2.1-.5-2.6-1.3M12 6v1.3M12 14.8v1.4" stroke={filled ? '#fff' : 'currentColor'} />
  </svg>
);

const Brand = ({ name, size = 34 }) => {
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

const Toggle = ({ on, onChange, variant }) => (
  <button className={`toggle ${on ? 'on' : ''} ${variant || ''}`} onClick={() => onChange(!on)} aria-pressed={on}><i /></button>
);

const Avatar = () => <div className="avatar" />;

function Header({ title, onBack, backIcon = 'back', right, align = 'center', white }) {
  return (
    <div className={`hdr ${align} ${white ? 'white' : ''}`}>
      {onBack && (
        <button className="rbtn" onClick={onBack}>{backIcon === 'close' ? <X size={20} /> : <ChevronLeft size={22} />}</button>
      )}
      <h1>{title}</h1>
      <div className="hdr-right">{right}</div>
    </div>
  );
}

/* ---------- bottom navigation, FAB and grid menu ---------- */

function TabBar({ tab, go, menuOpen, setMenuOpen }) {
  const tabs = [
    ['home', House, 'Home'],
    ['inbox', MessageCircle, 'Inbox'],
    ['products', ShoppingBag, 'Products'],
    ['sales', null, 'Sales'],
  ];
  return (
    <div className="tabbar">
      <div className="tabs">
        {tabs.map(([k, Icon, label]) => {
          const act = tab === k;
          return (
            <button key={k} className={`tab ${act ? 'act' : ''}`} onClick={() => go(k)}>
              {Icon ? <Icon size={22} strokeWidth={1.8} fill={act ? 'currentColor' : 'none'} color="currentColor" className={act ? 'filled' : ''} /> : <SalesIcon filled={act} />}
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      <button className={`gridbtn ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X size={24} /> : <LayoutGrid size={24} strokeWidth={1.7} />}
      </button>
    </div>
  );
}

function GridMenu({ close, push, toast }) {
  const items = [
    ['Analytics', ChartLine, () => toast('Analytics coming soon')],
    ['Auto-Replies', Bot, () => push('ai')],
    ['Live selling', Tv, () => toast('Live selling coming soon')],
    ['Comments', MessagesSquare, () => toast('No comments yet')],
    ['Settings', Settings, () => push('ai')],
  ];
  return (
    <>
      <div className="scrim" onClick={close} />
      <div className="gmenu">
        {items.map(([l, I, fn], i) => (
          <button key={l} className="gitem" style={{ animationDelay: `${(items.length - i) * 25}ms` }} onClick={() => { close(); fn(); }}>
            <span className="glabel">{l}</span>
            <span className="gicon"><I size={20} strokeWidth={1.7} /></span>
          </button>
        ))}
        <button className="gitem" onClick={() => { close(); toast('Your Pro trial ends today'); }}>
          <span className="glabel">Plan <span className="dot">·</span> <span style={{ color: '#ef4444' }}>Trial ends today</span></span>
          <span className="gicon"><History size={20} strokeWidth={1.7} /></span>
        </button>
      </div>
    </>
  );
}

/* ---------- HOME ---------- */

const TIPS = [
  'Tell your AI about the delivery fee',
  'Tell your AI about your shop location',
  'Tell your AI about returns and exchanges',
  'Tell your AI about your business hours',
  'Tell your AI about payment options',
  'Tell your AI about your return policy',
  'Tell your AI what you sell',
];

function WeekChart() {
  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  return (
    <div className="week">
      <div className="bars">{days.map((d, i) => <i key={d} className={i === 6 ? 'cur' : ''} />)}</div>
      <div className="days">{days.map((d, i) => <span key={d} className={i === 6 ? 'cur' : ''}>{d}</span>)}</div>
    </div>
  );
}

function Home({ s, set, push }) {
  const [tip, setTip] = useState(0);
  const [hidden, setHidden] = useState(false);
  const more = TIPS.length - 1 - tip;
  return (
    <>
      <div className="homehdr">
        <Avatar />
        <div className="who">
          <div className="name">Yijia <span className="protag"><Crown size={10} fill="currentColor" /> PRO TRIAL</span></div>
          <div className="mode"><Sparkles size={11} color="#22a55b" /> {['Suggests replies', 'Sends simple replies', 'Replies on its own'][s.mode]}</div>
        </div>
        <button className="rbtn"><Bell size={19} /></button>
      </div>
      <div className="scroll">
        <h2 className="greet">Good afternoon</h2>

        {!s.notif && (
          <div className="notif">
            <BellOff size={18} color="#ea7a12" fill="#ea7a12" />
            <div className="grow">
              <b>Notifications are off</b>
              <small>Customers who need you may wait unseen</small>
            </div>
            <button className="turnon" onClick={() => set({ notif: true, toast: 'Notifications turned on' })}>Turn on</button>
            <button className="nx" onClick={() => set({ notif: true })}><X size={16} /></button>
          </div>
        )}

        <button className="card setup" onClick={() => push('setup')}>
          <svg width="36" height="36" viewBox="0 0 36 36" className="ring">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e4e8f0" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#1f4fe6" strokeWidth="3" strokeLinecap="round"
              strokeDasharray={`${(s.done / 6) * 97.4} 97.4`} transform="rotate(-90 18 18)" />
          </svg>
          <div className="grow">
            <b>Finish setup: {s.done} of 6</b>
            <small>Next: {s.channel ? 'Add your products' : 'Connect where customers message you'}</small>
          </div>
          <ChevronRight size={18} color="#8a93a3" />
        </button>

        {!hidden && (
          <div className="card help">
            <div className="row">
              <span className="aibadge"><Bot size={13} /></span>
              <span className="muted grow">Help your AI</span>
              {more > 0 && <span className="morepill">+{more} more</span>}
            </div>
            <div key={tip} className="tipfade">
              <b className="tiptitle">{TIPS[tip]}</b>
              <small className="muted">Add it once and your AI answers it for you.</small>
            </div>
            <div className="helpbtns">
              <button className="btn blue" onClick={() => push('knowledge')}>Add</button>
              <button className="btn outline" onClick={() => (tip < TIPS.length - 1 ? setTip(tip + 1) : setHidden(true))}>Later</button>
            </div>
            <button className="notmine" onClick={() => setHidden(true)}>Not for my shop</button>
          </div>
        )}

        <div className="card">
          <div className="row between">
            <span className="todaychip"><Calendar size={12} /> Today <ChevronDown size={12} /></span>
            <span className="analytics">Analytics <ChevronRight size={14} /></span>
          </div>
          <div className="row between end" style={{ marginTop: 22 }}>
            <div>
              <small className="muted">Sales so far today</small>
              <div className="money">$0.00</div>
            </div>
            <WeekChart />
          </div>
          <div className="tiles">
            <div className="tile"><b>0</b><small>Orders</small></div>
            <div className="tile"><b>0</b><small>Messages</small></div>
            <div className="tile"><b>0%</b><small>AI answered</small></div>
          </div>
        </div>

        <h3 className="section">Latest</h3>
        <div className="card center-text">
          <small className="muted">No chats yet</small>
          <p className="latest-p">Connect where customers message you so your AI can answer them</p>
          <button className="btn outline wide" onClick={() => push('channels')}>Connect</button>
        </div>
      </div>
    </>
  );
}

/* ---------- INBOX ---------- */

function Inbox({ go }) {
  const [f, setF] = useState(null);
  const chips = [
    ['Needs reply', MessageSquareReply],
    ['Unread', InboxIcon],
    ['Follow up', Star],
    ['Messenger', null],
  ];
  return (
    <>
      <Header title="Inbox" align="left" white onBack={() => go('home')} right={<button className="rbtn"><Search size={19} /></button>} />
      <div className="chips white">
        {chips.map(([l, I]) => (
          <button key={l} className={`chip ${f === l ? 'on' : ''}`} onClick={() => setF(f === l ? null : l)}>
            {I ? <I size={13} /> : <Brand name="Facebook" size={13} />} {l}
          </button>
        ))}
      </div>
      <div className="scroll whitebg">
        {!f && (
          <div className="convo">
            <div className="tobsar"><Bot size={18} /></div>
            <div className="grow">
              <div className="row" style={{ gap: 6 }}><b>TobSar</b><span className="official">Official</span></div>
              <small className="muted">Ask us anything · 8:00-21:00</small>
            </div>
          </div>
        )}
        <div className="noconv">No conversations</div>
      </div>
    </>
  );
}

/* ---------- PRODUCTS ---------- */

function Products({ go, push }) {
  return (
    <>
      <Header title="Products" align="left" white onBack={() => go('home')}
        right={<><button className="rbtn"><Search size={19} /></button><button className="rbtn blue-ic" onClick={() => push('newproduct')}><Plus size={20} /></button></>} />
      <div className="scroll whitebg products">
        <div className="illus">
          <div className="illus-img"><Camera size={26} color="#fff" fill="#1f4fe6" strokeWidth={1.5} /></div>
          <div className="illus-lines"><i /><i /><i /><i /></div>
        </div>
        <h2>Add your first product</h2>
        <p className="muted">Snap a photo. AI fills in the name, colours and description for you.</p>
        <button className="btn blue big" onClick={() => push('newproduct')}><Camera size={17} /> Take a photo</button>
        <button className="btn whitepill" onClick={() => push('newproduct')}>Choose from photos</button>
        <button className="weblink">
          <span className="linkic"><Link size={15} /></span>
          <div className="grow"><b>Have a website or online menu?</b><small className="muted">Bring all your products in from one link</small></div>
          <ChevronRight size={16} color="#8a93a3" />
        </button>
        <button className="typeit" onClick={() => push('newproduct')}>Type it in myself</button>
        <div className="infonote"><Info size={12} /> Your AI can only quote prices and stock for products you add.</div>
        <button className="deleted"><Trash2 size={13} /> Deleted products</button>
      </div>
    </>
  );
}

/* ---------- SALES ---------- */

function Sales({ toast }) {
  const [f, setF] = useState('All sales');
  const [busy, setBusy] = useState(false);
  const retry = () => { setBusy(true); setTimeout(() => { setBusy(false); toast('Shop still not accessible'); }, 1000); };
  return (
    <>
      <div className="saleshdr">
        <div className="row between">
          <h1>Sales</h1>
          <span className="latest"><Calendar size={13} /> Latest <ChevronDown size={13} /></span>
        </div>
        <div className="chips">
          {['All sales', 'Unpacked', 'Packed'].map((c) => (
            <button key={c} className={`chip ${f === c ? 'on' : ''}`} onClick={() => setF(c)}>{c}{c === 'All sales' && <ChevronDown size={12} />}</button>
          ))}
        </div>
      </div>
      <div className="empty">
        <CloudOff size={44} strokeWidth={1.6} color="#8f97a6" />
        <p>Shop not found or not accessible.</p>
        <button className="btn dark" onClick={retry}><RotateCw size={14} className={busy ? 'spin' : ''} /> Try Again</button>
      </div>
    </>
  );
}

/* ---------- SETUP CHECKLIST ---------- */

function Setup({ s, push, back, toast }) {
  const Step = ({ n, t, onClick }) => (
    <button className="step" onClick={onClick}>
      <span className="num">{n}</span><b className="grow">{t}</b><ChevronRight size={18} color="#8a93a3" />
    </button>
  );
  return (
    <>
      <Header title="Set up your AI Assistant" onBack={back} />
      <div className="scroll setupscr">
        <div className="row between">
          <h2 className="donecount">{s.done} of 6 done</h2>
          <span className="probadge"><Crown size={12} /> Pro · starts when you connect</span>
        </div>
        <div className="progress"><i style={{ width: `${(s.done / 6) * 100}%` }} /></div>

        <div className="doneitem"><span className="chk"><Check size={12} strokeWidth={3} /></span><s>1 · Account made</s></div>
        {s.channel ? (
          <div className="doneitem"><span className="chk"><Check size={12} strokeWidth={3} /></span><s>2 · {s.channel} connected</s></div>
        ) : (
          <div className="step current">
            <div className="row start">
              <span className="num blue">2</span>
              <div>
                <b>Connect where customers message you</b>
                <p>Facebook, Instagram or Telegram, so your AI can answer them · About 1 min</p>
              </div>
            </div>
            <button className="btn blue tall" onClick={() => push('channels')}>Connect</button>
          </div>
        )}
        {s.products > 0 ? (
          <div className="doneitem"><span className="chk"><Check size={12} strokeWidth={3} /></span><s>3 · Products added</s></div>
        ) : <Step n={3} t="Add your products" onClick={() => push('newproduct')} />}

        <div className="step block">
          <div className="row start">
            <span className="num">4</span>
            <div><b>Shop knowledge</b><p>0 of 3 needed</p></div>
          </div>
          <div className="know3">
            <button onClick={() => push('knowledge')}><Tag size={16} color="#1f4fe6" />Prices</button>
            <button onClick={() => push('knowledge')}><Truck size={16} color="#1f4fe6" />Delivery &amp; pay on arrival</button>
            <button onClick={() => push('knowledge')}><MapPin size={16} color="#1f4fe6" />Location</button>
          </div>
          <button className="later" onClick={() => push('knowledge')}>Later is fine: QR code, hours, contacts <ChevronRight size={13} /></button>
        </div>

        <Step n={5} t="Try a test message" onClick={() => toast('Test message sent to your AI')} />
        <Step n={6} t="Turn on “AI is replying”" onClick={() => push('ai')} />
        <p className="stuck"><CircleHelp size={14} /> Stuck? Tell us what’s in the way</p>
      </div>
    </>
  );
}

/* ---------- CONNECTED CHANNELS ---------- */

function Channels({ s, set, back }) {
  const list = ['Facebook', 'Telegram', 'Instagram', 'TikTok'];
  return (
    <>
      <Header title="Connected channels" onBack={back} />
      <div className="scroll">
        <div className="lbl-sec">Sales channels</div>
        <div className="card list">
          {list.map((n) => {
            const on = s.channel === n;
            return (
              <div key={n} className="chrow">
                <Brand name={n} />
                <div className="grow"><b>{n}</b><small className="muted">{on ? 'Connected' : 'Not connected'}</small></div>
                <button className={`connect ${on ? 'ok' : ''}`}
                  onClick={() => set(on ? { channel: null, done: s.done - 1 } : { channel: n, done: s.channel ? s.done : s.done + 1, toast: `${n} connected` })}>
                  {on ? 'Connected' : 'Connect'}
                </button>
              </div>
            );
          })}
        </div>
        <p className="foot">Connect your sales channels. Each platform supports multiple accounts.</p>
        <div className="lbl-sec">Payment check</div>
        <div className="card chrow solo">
          <span className="aba">ABA</span>
          <div className="grow"><b>ABA PayWay</b><small className="muted ellip">Confirm slips with ABA’s own payment system</small></div>
          <span className="setup-pill">Set up</span><ChevronRight size={16} color="#8a93a3" />
        </div>
      </div>
    </>
  );
}

/* ---------- NEW PRODUCT ---------- */

const COLORS = [['Black', '#111'], ['White', '#fff'], ['Grey', '#9aa1ad'], ['Navy', '#1e2a5a'], ['Red', '#e5383b'], ['Blue', '#2563eb'], ['Green', '#22a55b']];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

function NewProduct({ s, set, back }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [tags, setTags] = useState([]);
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState(0);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const tog = (arr, setArr, v) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const can = title.trim().length > 0;
  const save = () => {
    if (!can) return set({ toast: 'Add a product title first' });
    set({ products: s.products + 1, done: s.products ? s.done : s.done + 1, toast: 'Product saved' });
    back();
  };
  return (
    <>
      <Header title="New Product" onBack={back} backIcon="close" right={<button className={`savebtn ${can ? 'ready' : ''}`} onClick={save}>Save</button>} />
      <div className="scroll np">
        <button className="addphotos">
          <span className="ap-ic"><ImagePlus size={18} /></span>
          <b>Add photos</b>
          <small>AI drafts the title and details from your photos</small>
        </button>
        <p className="fromweb"><Link size={12} /> Or bring products from your website</p>

        <div className="grid2">
          <div><label>Store</label><div className="sel dark"><span className="ylogo">Y</span> Yijia</div></div>
          <div><label>Channels</label><div className="sel"><span className="ellip grow">{s.channel || 'No channels connected'}</span><ChevronDown size={15} /></div></div>
        </div>

        <input className="ptitle" placeholder="Product title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="row start">
          <textarea className="pdesc" rows={2} placeholder="Describe your product — AI uses this to answer customer questions." value={desc} onChange={(e) => setDesc(e.target.value)} />
          <span className="expand"><Maximize2 size={13} /></span>
        </div>

        <div className="grid2">
          <div><label>Category</label><div className="sel">Select<ChevronRight size={15} /></div></div>
          <div><label>Sub-category</label><div className="sel">Choose a category<ChevronRight size={15} /></div></div>
          <div><label>Condition</label><div className="sel">Select<ChevronRight size={15} /></div></div>
          <div><label>Brand</label><input className="sel" placeholder="Brand on the item" /></div>
        </div>

        <label>Tags</label>
        <div className="tagwrap">
          {['New arrival', 'Sale', 'Featured', 'Khmer', 'Handmade', 'COD', 'Bestseller'].map((t) => (
            <button key={t} className={`ptag ${tags.includes(t) ? 'on' : ''}`} onClick={() => tog(tags, setTags, t)}>{t}</button>
          ))}
          <button className="ptag add"><Plus size={12} /> Add</button>
        </div>
      </div>

      <div className={`psheet ${open ? 'open' : ''}`}>
        {!open && <span className="handle" />}
        <button className="sheethead" onClick={() => setOpen(!open)}>
          <Tag size={19} color={open ? '#1f4fe6' : '#6b7280'} fill={open ? '#1f4fe6' : 'none'} />
          <b className="grow">Add price · Add stock</b>
          <span className="chev">{open ? <ChevronDown size={17} /> : <ChevronUp size={17} />}</span>
        </button>
        {open && (
          <div className="sheetbody">
            <div className="row between"><h3>Pricing</h3><span className="usd">USD <ArrowLeftRight size={11} /></span></div>
            <div className="grid2">
              <div><label>Selling price</label>
                <div className="sel"><span>$</span><input value={price} placeholder="0.00" inputMode="decimal" onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ''))} /></div></div>
              <div><label>Stock</label>
                <div className="sel stepper">
                  <button onClick={() => setStock(Math.max(0, stock - 1))} disabled={stock === 0}><Minus size={13} /></button>
                  <span className="grow center">{stock}</span><span className="muted">pcs</span>
                  <button onClick={() => setStock(stock + 1)}><Plus size={13} /></button>
                </div></div>
            </div>
            <button className="bluelink"><Plus size={13} /> Price for more items</button>
            <button className="bluelink"><Plus size={13} /> Add discount or cost</button>

            <div className="row between" style={{ marginTop: 22 }}>
              <small className="muted">Key details (Optional)</small>
              <button className="adddetail"><Plus size={13} /> Add a detail</button>
            </div>
            <label>Model</label>
            <input className="sel" placeholder="Model name or number" />
            <p className="tiny">AI answers customers based on these details. Add only what is true.</p>

            <h3 style={{ marginTop: 24 }}>Variants</h3>
            <label>Color</label>
            <div className="hscroll">
              {COLORS.map(([n, c]) => (
                <button key={n} className={`ptag ${colors.includes(n) ? 'on' : ''}`} onClick={() => tog(colors, setColors, n)}>
                  <i className="cdot" style={{ background: c }} /> {n}
                </button>
              ))}
            </div>
            <label>Size</label>
            <div className="tagwrap">
              {SIZES.map((z) => <button key={z} className={`ptag sz ${sizes.includes(z) ? 'on' : ''}`} onClick={() => tog(sizes, setSizes, z)}>{z}</button>)}
              <button className="ptag add"><Plus size={12} /> Add</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- AI ASSISTANT SETUP ---------- */

const MODES = [
  ['Suggests replies', 'AI writes drafts. You send every reply.'],
  ['Sends simple replies', 'AI sends the easy answers it is sure about. You answer the rest.'],
  ['Replies on its own', 'AI answers most chats. Bargaining, complaints and answers not in your shop info wait for you.'],
];
const TONE_REPLY = { Friendly: 'Yes! It’s still available 😊', Polite: 'Yes, it is still available.', Casual: 'Yes, still have.' };
const FACTS = ['What you sell', 'Contacts', 'Delivery and shipping', 'Delivery fee', 'Business hours', 'Payment info', 'KHQR code', 'Return policy', 'Things AI must never say'];

function AISetup({ s, set, back, initialTab }) {
  const [tab, setTab] = useState(initialTab);
  const [saving, setSaving] = useState(false);
  const [tone, setTone] = useState('Casual');
  const [voice, setVoice] = useState('Male');
  const [facts, setFacts] = useState([]);
  const timer = useRef();
  const change = (fn) => (...a) => { fn(...a); setSaving(true); clearTimeout(timer.current); timer.current = setTimeout(() => setSaving(false), 700); };

  return (
    <>
      <Header title="AI assistant setup" onBack={back}
        right={<span className="saved">{saving ? 'Saving…' : <><Cloud size={13} fill="#16a34a" /> Saved</>}</span>} />
      <div className="seg main">
        <button className={tab === 'control' ? 'on' : ''} onClick={() => setTab('control')}><SlidersHorizontal size={14} /> AI control</button>
        <button className={tab === 'knowledge' ? 'on' : ''} onClick={() => setTab('knowledge')}><BookOpen size={14} /> Shop knowledge</button>
      </div>

      <div className="scroll aiscr" key={tab}>
        {tab === 'control' ? (
          <>
            <div className="aihero">
              <svg className="sparkle" viewBox="0 0 100 100"><path d="M50 0C54 35 65 46 100 50 65 54 54 65 50 100 46 65 35 54 0 50 35 46 46 35 50 0z" fill="#fff" /></svg>
              <div className="row between"><b>AI is {s.aiOn ? 'replying' : 'paused'}</b><Toggle on={s.aiOn} onChange={change((v) => set({ aiOn: v, done: v ? Math.max(s.done, s.done) : s.done }))} variant="onblue" /></div>
              <small>{s.channel ? `Replying on ${s.channel}` : 'No chat channel is connected yet'}</small>
              <div className="herotiles">
                <div><b>0</b><small>Sent by AI in 7 days</small></div>
                <div><b>0</b><small>Chats waiting for you</small></div>
              </div>
            </div>

            <div className="card row">
              <span className="gcloud"><Cloud size={16} fill="#fbbf24" color="#60a5fa" /></span>
              <div className="grow"><b className="t13">Share shop data with Google AI</b><small className="muted">The AI can read your chats and reply</small></div>
              <Toggle on={s.google} onChange={change((v) => set({ google: v }))} variant="green" />
            </div>

            <div className="card">
              <div className="row between"><b>How AI replies</b><span className="rec"><Star size={11} fill="#16a34a" /> Recommended</span></div>
              {MODES.map(([t, d], i) => {
                const sel = s.mode === i;
                return (
                  <button key={t} className={`opt ${sel ? 'picked' : ''}`} onClick={change(() => set({ mode: i }))}>
                    <div className="row start between">
                      <div><b>{t}</b><small>{d}</small></div>
                      <span className="radio">{sel && <Check size={12} strokeWidth={3} />}</span>
                    </div>
                    {sel && i === 1 && (
                      <div className="modedetail">
                        <div className="md"><CircleCheck size={15} fill="#22a55b" color="#fff" /><div><b>AI sends</b><small>Greetings · Shop location · Saved answers · Price and stock</small></div></div>
                        <div className="md"><User size={15} fill="#6b7280" color="#6b7280" /><div><b>You decide</b><small>Order steps · Photo matches · Small talk · Complaints and refunds · Bargaining · Asks for a person · Anything unsure</small></div></div>
                        <div className="mdfoot"><Hand size={14} color="#1f4fe6" /> You reply, AI waits 1 minute in that chat</div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="card">
              <b>AI tone</b>
              <div className="seg inner">
                {['Friendly', 'Polite', 'Casual'].map((t) => <button key={t} className={tone === t ? 'on' : ''} onClick={change(() => setTone(t))}>{t}</button>)}
              </div>
              <div className="example">
                <small className="muted">Example reply</small>
                <div className="bub in">Is this still available?</div>
                <div className="bub out" key={tone}>{TONE_REPLY[tone]}</div>
              </div>
              <b style={{ display: 'block', marginTop: 16 }}>AI voice</b>
              <small className="muted">Whether your assistant speaks as a man (បាទ) or a woman (ចាស)</small>
              <div className="seg inner">
                {[['Male', 'ប្រុស'], ['Female', 'ស្រី']].map(([v, k]) => <button key={v} className={voice === v ? 'on' : ''} onClick={change(() => setVoice(v))}>{v} · {k}</button>)}
              </div>
              <button className="langrow">
                <span className="lic"><Languages size={15} /></span>
                <div className="grow"><small className="muted">Reply language</small><span>Mirror Customer · Khmer when they write Khmer, English when they write English.</span></div>
                <ChevronRight size={16} color="#8a93a3" />
              </button>
              <div className="langrow">
                <span className="lic"><Smile size={15} /></span>
                <div className="grow"><small className="muted">Opening greeting</small><span className="muted">Not added yet</span></div>
                <button className="addlink">Add</button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="card">
              <div className="row between"><b>Shop facts</b><span className="factcount"><i><em style={{ width: `${(Math.min(facts.length, 8) / 8) * 100}%` }} /></i>{Math.min(facts.length, 8)} of 8</span></div>
              <div className="tagwrap" style={{ marginTop: 14 }}>
                {FACTS.map((f) => {
                  const on = facts.includes(f);
                  return <button key={f} className={`fact ${on ? 'on' : ''}`} onClick={change(() => setFacts(on ? facts.filter((x) => x !== f) : [...facts, f]))}>{on ? <Check size={12} /> : <Plus size={12} />} {f}</button>;
                })}
              </div>
            </div>
            <div className="card"><b>Locations</b><div className="tagwrap" style={{ marginTop: 12 }}><button className="fact"><Plus size={12} /> Shop location</button></div></div>
            <div className="card"><div className="row between"><b>Shop FAQs</b><button className="addlink"><Plus size={13} /> Add</button></div><small className="muted" style={{ display: 'block', marginTop: 10 }}>Add questions customers ask often</small></div>
          </>
        )}
      </div>
    </>
  );
}

/* ---------- APP SHELL ---------- */

export default function App() {
  const startAt = window.location.hash.slice(1);
  const roots = ['home', 'inbox', 'products', 'sales'];
  const [stack, setStack] = useState(startAt && !roots.includes(startAt) && startAt !== 'menu' ? ['home', startAt] : [roots.includes(startAt) ? startAt : 'home']);
  const [tab, setTab] = useState(roots.includes(startAt) ? startAt : 'home');
  const [menu, setMenu] = useState(startAt === 'menu');
  const [s, setS] = useState({ notif: false, channel: null, done: 1, products: 0, mode: 1, aiOn: true, google: true, toast: '' });
  const set = (p) => setS((o) => ({ ...o, ...p }));
  const toast = (t) => set({ toast: t });
  const push = (v) => { setMenu(false); setStack((st) => [...st, v]); };
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));
  const go = (t) => { setMenu(false); setTab(t); setStack([t]); };
  const top = stack[stack.length - 1];
  const isRoot = ['home', 'inbox', 'products', 'sales'].includes(top);

  const tRef = useRef();
  useEffect(() => {
    if (!s.toast) return;
    clearTimeout(tRef.current);
    tRef.current = setTimeout(() => set({ toast: '' }), 2000);
  }, [s.toast]);

  return (
    <div className="stage">
      <div className="phone">
        <div className="status">
          <span className="time">12:36</span>
          <span className="island" />
          <span className="sicons">
            <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" opacity=".3" /></svg>
            <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5l2.2-2.6a3.2 3.2 0 00-4.4 0L8 11.5zM3.6 6.4a6.4 6.4 0 018.8 0l1.5-1.8a8.8 8.8 0 00-11.8 0l1.5 1.8zM.1 2.4l1.5 1.8a9.8 9.8 0 0112.8 0L15.9 2.4A12.2 12.2 0 00.1 2.4z" /></svg>
            <span className="batt"><b>22</b></span>
          </span>
        </div>

        {s.toast && <div className="toast">{s.toast}</div>}

        <div className={`screen ${isRoot ? 'root' : 'pushed'}`} key={top + stack.length}>
          {top === 'home' && <Home s={s} set={set} push={push} />}
          {top === 'inbox' && <Inbox go={go} />}
          {top === 'products' && <Products go={go} push={push} />}
          {top === 'sales' && <Sales toast={toast} />}
          {top === 'setup' && <Setup s={s} push={push} back={back} toast={toast} />}
          {top === 'channels' && <Channels s={s} set={set} back={back} />}
          {top === 'newproduct' && <NewProduct s={s} set={set} back={back} />}
          {top === 'ai' && <AISetup s={s} set={set} back={back} initialTab="control" />}
          {top === 'knowledge' && <AISetup s={s} set={set} back={back} initialTab="knowledge" />}
        </div>

        {isRoot && (
          <>
            {menu && <GridMenu close={() => setMenu(false)} push={push} toast={toast} />}
            {(top === 'home' || top === 'sales')
              ? <button className="fab" onClick={() => push('newproduct')}><Store size={18} /> Sell in store</button>
              : <button className="fab round" onClick={() => push('newproduct')}><Store size={20} /></button>}
            <TabBar tab={tab} go={go} menuOpen={menu} setMenuOpen={setMenu} />
          </>
        )}
        <div className="homebar" />
      </div>
    </div>
  );
}
