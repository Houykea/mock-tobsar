import React, { useState, useEffect, useRef } from 'react';
import {
  Bell, Crown, Sparkles, BellOff, X, ChevronRight, ChevronDown, ChevronLeft, ChevronUp, Calendar, House,
  MessageCircle, ShoppingBag, LayoutGrid, Store, Search, Plus, Camera, Link, Info, Trash2, CloudOff, RotateCw,
  Bot, Tv, MessagesSquare, Settings, History, Tag, ImagePlus, Maximize2, Minus, BookOpen,
  SlidersHorizontal, Cloud, CircleCheck, User, Hand, Languages, Smile, MapPin, Truck, CircleHelp, Check, Star,
  Inbox as InboxIcon, MessageSquareReply, ArrowLeftRight,
} from 'lucide-react';
import { Header, Brand, Toggle } from './ui.jsx';
import { track } from './analytics.js';
import {
  doneCount, nextStep, reminderFor, SetupChecklist, ConnectChannel, QuickFacts, TestChat,
  HelpSheet, PushBanner, TestPanel,
} from './onboarding.jsx';
import { AuthScreen } from './auth.jsx';
import { Settings as SettingsScreen, BusinessProfile, businessOf } from './settings.jsx';
import { Spotlight, TOUR, EXAMPLE_PRODUCT, ProductArt } from './tour.jsx';

/* ---------- small building blocks ---------- */

const SalesIcon = ({ size = 22, filled }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="3" width="16" height="18" rx="2.5" fill={filled ? 'currentColor' : 'none'} />
    <path d="M14.5 8.5c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.4.8-2.4 1.8 0 2.4 5 1.2 5 3.8 0 1-1.1 1.9-2.6 1.9-1.2 0-2.1-.5-2.6-1.3M12 6v1.3M12 14.8v1.4" stroke={filled ? '#fff' : 'currentColor'} />
  </svg>
);

const Avatar = () => <div className="avatar" />;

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
            <button key={k} className={`tab ${act ? 'act' : ''}`} onClick={() => go(k)} data-tour={`tab-${k}`}>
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
    ['Auto-Replies', Bot, () => push('ai')],
    ['Live selling', Tv, () => toast('Live selling coming soon')],
    ['Comments', MessagesSquare, () => toast('No comments yet')],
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
  const done = doneCount(s);
  const next = nextStep(s);
  return (
    <>
      <div className="homehdr">
        <Avatar />
        <div className="who">
          <div className="name">{businessOf(s).name} <span className="protag"><Crown size={10} fill="currentColor" /> PRO TRIAL</span></div>
          <div className="mode"><Sparkles size={11} color="#22a55b" /> {['Suggests replies', 'Sends simple replies', 'Replies on its own'][s.mode]}</div>
        </div>
        <button className="rbtn" aria-label="Settings" onClick={() => push('settings')}><Settings size={19} /></button>
        <button className="rbtn" aria-label="Notifications"><Bell size={19} /></button>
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

        {next && (
          <button className="card setup" onClick={() => { track('setup_card_tapped', { from: 'home' }); push('setup'); }}>
            <svg width="36" height="36" viewBox="0 0 36 36" className="ring">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e4e8f0" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#1f4fe6" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${(done / 6) * 97.4} 97.4`} transform="rotate(-90 18 18)" />
            </svg>
            <div className="grow">
              <b>Finish setup: {done} of 6</b>
              <small>Next: {next.title} · {next.time}</small>
            </div>
            <ChevronRight size={18} color="#8a93a3" />
          </button>
        )}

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
              <button className="btn blue" onClick={() => push('quickfacts')}>Add</button>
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

function Inbox({ go, s, openStep }) {
  const [f, setF] = useState(null);
  const r = s.chatReminder;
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
          <button className="convo" style={{ width: '100%' }} onClick={() => r && openStep(r.stepId, 'chat')}>
            <div className="tobsar"><Bot size={18} /></div>
            <div className="grow">
              <div className="row" style={{ gap: 6 }}><b>TobSar</b><span className="official">Official</span>{r && <small className="muted" style={{ marginLeft: 'auto' }}>now</small>}</div>
              {r
                ? <small className="ellip" style={{ color: 'var(--ink)', fontWeight: 600 }}>{r.title}: {r.body}</small>
                : <small className="muted">Ask us anything · 8:00-21:00</small>}
            </div>
            {r && <span className="unread" />}
          </button>
        )}
        {!r && <div className="noconv">No conversations</div>}
      </div>
    </>
  );
}

/* ---------- PRODUCTS ---------- */

function Products({ s, set, go, push }) {
  const [confirm, setConfirm] = useState(null);
  const list = s.productList;
  const startNew = (example) => { set({ npDraft: example ? EXAMPLE_PRODUCT : null }); push('newproduct'); };
  const remove = (id) => {
    const p = list.find((x) => x.id === id);
    track('product_deleted', { example: !!p?.example });
    const productList = list.filter((x) => x.id !== id);
    set({ productList, steps: productList.length ? s.steps : { ...s.steps, product: false }, toast: 'Product deleted' });
    setConfirm(null);
  };

  return (
    <>
      <Header title="Products" align="left" white onBack={() => go('home')}
        right={<><button className="rbtn" aria-label="Search"><Search size={19} /></button><button className="rbtn blue-ic" aria-label="Add product" onClick={() => startNew(false)}><Plus size={20} /></button></>} />
      {list.length > 0 ? (
        <div className="scroll whitebg">
          <div className="plist-head"><b>{list.length} product{list.length > 1 ? 's' : ''}</b><button className="addlink" onClick={() => startNew(false)}><Plus size={14} /> Add</button></div>
          {list.map((p, i) => (
            <React.Fragment key={p.id}>
              <div className="pitem" data-tour={i === 0 ? 'product-0' : undefined} role="button" tabIndex={0}
                onClick={() => { track('product_viewed', { example: !!p.example }); set({ viewProduct: p.id }); push('productdetail'); }}>
                <ProductArt size={64} />
                <div className="grow">
                  <b>{p.title} {p.example && <span className="exbadge">Example</span>}</b>
                  <small className="muted">{[p.category, p.colors?.join(', ')].filter(Boolean).join(' · ')}</small>
                  <span className="pprice">${Number(p.price || 0).toFixed(2)} <small className="muted" style={{ display: 'inline', fontWeight: 400 }}>· {p.stock} in stock</small></span>
                </div>
                <button className="pdel" aria-label={`Delete ${p.title}`} onClick={(e) => { e.stopPropagation(); setConfirm(confirm === p.id ? null : p.id); }}><Trash2 size={17} /></button>
              </div>
              {confirm === p.id && (
                <div className="pconfirm">
                  <button onClick={() => setConfirm(null)}>Keep</button>
                  <button className="del" onClick={() => remove(p.id)}>Delete</button>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <div className="scroll whitebg products">
          <div className="illus">
            <div className="illus-img"><Camera size={26} color="#fff" fill="#1f4fe6" strokeWidth={1.5} /></div>
            <div className="illus-lines"><i /><i /><i /><i /></div>
          </div>
          <h2>Add your first product</h2>
          <p className="muted">Snap a photo. AI fills in the name, colours and description for you.</p>
          <button className="btn blue big" onClick={() => startNew(false)}><Camera size={17} /> Take a photo</button>
          <button className="btn example" data-tour="add-example" onClick={() => { track('example_product_opened'); startNew(true); }}><Sparkles size={15} /> Try an example</button>
          <button className="btn whitepill" onClick={() => startNew(false)}>Choose from photos</button>
          <button className="typeit" onClick={() => startNew(false)}>Type it in myself</button>
          <div className="infonote"><Info size={12} /> Your AI can only quote prices and stock for products you add.</div>
        </div>
      )}
    </>
  );
}

/* ---------- PRODUCT DETAIL ---------- */

const COLOR_HEX = { Black: '#111', White: '#fff', Grey: '#9aa1ad', Navy: '#1e2a5a', Red: '#e5383b', Blue: '#2563eb', Green: '#22a55b' };

function ProductDetail({ s, set, back }) {
  const p = s.productList.find((x) => x.id === s.viewProduct);
  const [confirm, setConfirm] = useState(false);
  if (!p) {
    return (<><Header title="Product" onBack={back} /><div className="empty"><p>This product was deleted.</p></div></>);
  }
  const remove = () => {
    const productList = s.productList.filter((x) => x.id !== p.id);
    track('product_deleted', { example: !!p.example, from: 'detail' });
    set({ productList, viewProduct: null, steps: productList.length ? s.steps : { ...s.steps, product: false }, toast: 'Product deleted' });
    back();
  };
  const rows = [
    ['Category', [p.category, p.sub].filter(Boolean).join(' › ')],
    ['Condition', p.condition],
    ['Brand', p.brand],
    ['Sells on', s.channel],
  ].filter(([, v]) => v);

  return (
    <>
      <Header title="Product details" onBack={back} />
      <div className="scroll pd">
        <div className="pd-hero">
          <ProductArt size={180} radius={24} />
          {p.example && <span className="exbadge pd-ex">Example</span>}
        </div>

        <div data-tour="pd-info">
          <h2 className="pd-title">{p.title}</h2>
          <div className="pd-price">
            <b>${Number(p.price || 0).toFixed(2)}</b>
            <span className={`pd-stock ${p.stock > 0 ? 'in' : 'out'}`}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>
          </div>
          {p.desc && <p className="pd-desc">{p.desc}</p>}

          {(p.colors?.length > 0 || p.sizes?.length > 0) && (
            <div className="card pd-card">
              {p.colors?.length > 0 && (<><small className="muted">Colours</small>
                <div className="tagwrap" style={{ marginTop: 8 }}>{p.colors.map((c) => <span key={c} className="ptag"><i className="cdot" style={{ background: COLOR_HEX[c] }} /> {c}</span>)}</div></>)}
              {p.sizes?.length > 0 && (<><small className="muted" style={{ marginTop: 12 }}>Sizes</small>
                <div className="tagwrap" style={{ marginTop: 8 }}>{p.sizes.map((z) => <span key={z} className="ptag sz">{z}</span>)}</div></>)}
            </div>
          )}

          {rows.length > 0 && (
            <div className="card pd-card pd-rows">
              {rows.map(([k, v]) => <div key={k} className="row between"><small className="muted">{k}</small><span>{v}</span></div>)}
            </div>
          )}

          {p.tags?.length > 0 && <div className="tagwrap pd-tags">{p.tags.map((t) => <span key={t} className="ptag on">{t}</span>)}</div>}
        </div>

        <div className="pd-ai"><Sparkles size={14} /> Your AI uses these details to answer customers.</div>

        {confirm ? (
          <div className="pconfirm" style={{ marginTop: 14 }}>
            <button onClick={() => setConfirm(false)}>Keep</button>
            <button className="del" onClick={remove}>Delete</button>
          </div>
        ) : (
          <button className="btn pd-del" onClick={() => setConfirm(true)}><Trash2 size={15} /> Delete product</button>
        )}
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

/* ---------- NEW PRODUCT ---------- */

const COLORS = [['Black', '#111'], ['White', '#fff'], ['Grey', '#9aa1ad'], ['Navy', '#1e2a5a'], ['Red', '#e5383b'], ['Blue', '#2563eb'], ['Green', '#22a55b']];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

function NewProduct({ s, set, back, go }) {
  // A draft (e.g. the tour's example product) arrives pre-filled; it is consumed once.
  const [d] = useState(() => s.npDraft || {});
  useEffect(() => { if (s.npDraft) set({ npDraft: null }); }, []);
  const isExample = !!d.example;

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(d.title || '');
  const [desc, setDesc] = useState(d.desc || '');
  const [brand, setBrand] = useState(d.brand || '');
  const [tags, setTags] = useState(d.tags || []);
  const [price, setPrice] = useState(d.price || '');
  const [stock, setStock] = useState(d.stock || 0);
  const [colors, setColors] = useState(d.colors || []);
  const [sizes, setSizes] = useState(d.sizes || []);
  const tog = (arr, setArr, v) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const can = title.trim().length > 0;

  const create = () => {
    if (!can) return set({ toast: 'Add a product title first' });
    const product = {
      id: Date.now(), title: title.trim(), desc, brand, tags, price, stock, colors, sizes,
      category: d.category || '', sub: d.sub || '', condition: d.condition || '', example: isExample,
    };
    set({ productList: [product, ...s.productList], steps: { ...s.steps, product: true }, toast: isExample ? 'Example created. Delete it anytime.' : 'Product created' });
    track('product_created', { example: isExample });
    if (!s.steps.product) track('step_completed', { step: 'product' });
    go('products');
  };

  return (
    <>
      <Header title="New Product" onBack={back} backIcon="close"
        right={<span data-tour="np-create"><button className={`savebtn ${can ? 'ready' : ''}`} onClick={create}>Create</button></span>} />
      <div className="scroll np">
        <div data-tour="np-example">
          {isExample && <div className="exbanner"><Sparkles size={14} /> Example product. Edit anything, or delete it later.</div>}
          {isExample ? (
            <div className="np-photo">
              <ProductArt size={64} />
              <span className="addmore"><ImagePlus size={18} /></span>
              <small className="muted grow">1 photo · AI filled the details</small>
            </div>
          ) : (
            <button className="addphotos">
              <span className="ap-ic"><ImagePlus size={18} /></span>
              <b>Add photos</b>
              <small>AI drafts the title and details from your photos</small>
            </button>
          )}
          <input className="ptitle" placeholder="Product title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="row start">
            <textarea className="pdesc" rows={2} placeholder="Describe your product — AI uses this to answer customer questions." value={desc} onChange={(e) => setDesc(e.target.value)} />
            <span className="expand"><Maximize2 size={13} /></span>
          </div>
        </div>

        {!isExample && <p className="fromweb"><Link size={12} /> Or bring products from your website</p>}

        <div className="grid2" style={{ marginTop: 22 }}>
          <div><label>Store</label><div className="sel dark"><span className="ylogo">Y</span> Yijia</div></div>
          <div><label>Channels</label><div className="sel"><span className="ellip grow">{s.channel || 'No channels connected'}</span><ChevronDown size={15} /></div></div>
          <div><label>Category</label><div className={`sel ${d.category ? 'filled' : ''}`}>{d.category || 'Select'}<ChevronRight size={15} /></div></div>
          <div><label>Sub-category</label><div className={`sel ${d.sub ? 'filled' : ''}`}>{d.sub || 'Choose a category'}<ChevronRight size={15} /></div></div>
          <div><label>Condition</label><div className={`sel ${d.condition ? 'filled' : ''}`}>{d.condition || 'Select'}<ChevronRight size={15} /></div></div>
          <div><label>Brand</label><input className="sel filled" placeholder="Brand on the item" value={brand} onChange={(e) => setBrand(e.target.value)} /></div>
        </div>

        <label>Tags</label>
        <div className="tagwrap">
          {['New arrival', 'Sale', 'Featured', 'Khmer', 'Handmade', 'COD', 'Bestseller'].map((t) => (
            <button key={t} className={`ptag ${tags.includes(t) ? 'on' : ''}`} onClick={() => tog(tags, setTags, t)}>{t}</button>
          ))}
          <button className="ptag add"><Plus size={12} /> Add</button>
        </div>
      </div>

      <div className={`psheet ${open ? 'open' : ''}`} data-tour="np-price">
        {!open && <span className="handle" />}
        <button className="sheethead" onClick={() => setOpen(!open)}>
          <Tag size={19} color={open || price ? '#1f4fe6' : '#6b7280'} fill={open ? '#1f4fe6' : 'none'} />
          <span className="grow">
            <b style={{ display: 'block' }}>{price ? `$${Number(price).toFixed(2)} · ${stock} in stock` : 'Add price · Add stock'}</b>
            {price && !open && <span className="sheetsum">Tap to edit price, stock and variants</span>}
          </span>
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
                  <span className="grow center" style={{ color: 'var(--ink)' }}>{stock}</span><span className="muted">pcs</span>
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
              <div className="row between"><b>AI is {s.aiOn ? 'replying' : 'paused'}</b><Toggle on={s.aiOn} onChange={change((v) => { set({ aiOn: v, steps: v ? { ...s.steps, ai: true } : s.steps }); if (v && !s.steps.ai) track('step_completed', { step: 'ai', from: 'ai_settings' }); })} variant="onblue" /></div>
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

const STORE_KEY = 'tobsar_state_v3';
const ROOTS = ['home', 'inbox', 'products', 'sales'];
const FRESH = {
  signedIn: false, account: null, notif: false, channels: [], channel: null, productList: [], npDraft: null,
  mode: 1, aiOn: false, google: true, tour: null,
  steps: { account: true, channel: false, product: false, knowledge: false, test: false, ai: false },
  skipped: [], facts: { prices: '', delivery: '', location: '' }, chatReminder: null, focusStep: null,
};
// Demo timing: the real trigger would be "no progress for 24 hours".
const REMINDER_DELAY_MS = 20000;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    return saved ? { ...FRESH, ...saved, toast: '', help: null } : { ...FRESH, toast: '', help: null };
  } catch {
    return { ...FRESH, toast: '', help: null };
  }
}

export default function App() {
  const startAt = window.location.hash.slice(1);
  const [stack, setStack] = useState(startAt && !ROOTS.includes(startAt) && startAt !== 'menu' ? ['home', startAt] : [ROOTS.includes(startAt) ? startAt : 'home']);
  const [tab, setTab] = useState(ROOTS.includes(startAt) ? startAt : 'home');
  const [menu, setMenu] = useState(startAt === 'menu');
  const [s, setS] = useState(loadState);
  const [pushR, setPushR] = useState(null);
  const remindedRef = useRef(false);

  const set = (p) => setS((o) => ({ ...o, ...p }));
  const toast = (t) => set({ toast: t });
  const push = (v) => { setMenu(false); setStack((st) => [...st, v]); };
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));
  const go = (t) => { setMenu(false); setTab(t); setStack([t]); };
  const top = stack[stack.length - 1];
  const isRoot = ROOTS.includes(top);
  const done = doneCount(s);
  const openHelp = (help) => set({ help });
  const touring = s.signedIn && s.tour !== null;

  /* ----- sign up / sign in ----- */
  const onAuth = ({ provider, channels, name }) => {
    const hasProducts = s.productList.length > 0;
    set({
      signedIn: true, account: { provider, name }, channels, channel: channels.join(' · ') || null,
      steps: { ...s.steps, account: true, channel: channels.length > 0 || s.steps.channel },
      tour: hasProducts ? null : 0, toast: channels.length ? `Welcome, ${name}! ${channels.join(' & ')} connected` : `Welcome, ${name}!`,
    });
    if (channels.length) track('step_completed', { step: 'channel', channel: channels.join('+'), via: 'signup' });
    if (!hasProducts) track('tour_started');
    setTab('home');
    setStack(['home']);
  };

  /* ----- guided product tour ----- */
  useEffect(() => {
    if (!touring) return;
    const i = s.tour;
    const advance = (n) => { track('tour_step_done', { step: i + 1 }); set({ tour: n }); };
    if (i === 0 && top === 'products') advance(1);
    else if (i === 1 && top === 'newproduct') advance(2);
    else if (i === 4 && top === 'products' && s.productList.some((p) => p.example)) advance(5);
    else if (i === 5 && top === 'productdetail') advance(6);
  }, [top, s.tour, s.productList.length]);

  // Resuming after a reload: restart the tour from step 1 on Home.
  useEffect(() => {
    if (touring && TOUR[s.tour].screen !== top) {
      set({ tour: s.productList.length ? null : 0 });
      setTab('home');
      setStack(['home']);
    }
  }, []);

  const endTour = (completed) => {
    track(completed ? 'tour_completed' : 'tour_skipped', { at: s.tour + 1 });
    set({ tour: null, toast: completed ? 'Nice! Next: finish setup on Home' : '' });
  };

  /* ----- reminders ----- */
  const openStep = (stepId, via) => {
    track('reminder_tapped', { via, step: stepId });
    setPushR(null);
    setMenu(false);
    set({ focusStep: stepId, chatReminder: via === 'chat' ? null : s.chatReminder });
    setTab('home');
    setStack(['home', 'setup']);
  };

  const sendReminder = (via) => {
    if (!s.signedIn) return toast('Sign in first');
    const r = reminderFor(s);
    if (!r) return toast('Setup is already finished');
    track('reminder_sent', { via, step: r.stepId, done });
    if (via === 'push') setPushR(r);
    else { set({ chatReminder: r }); setPushR({ ...r, title: 'New message from TobSar', viaChat: true }); }
  };

  useEffect(() => {
    if (!s.signedIn || touring || done === 6 || !isRoot || remindedRef.current) return;
    const t = setTimeout(() => { remindedRef.current = true; sendReminder('push'); }, REMINDER_DELAY_MS);
    return () => clearTimeout(t);
  }, [done, top, s.signedIn, touring]);

  /* ----- persistence + misc ----- */
  useEffect(() => {
    const { toast: _t, help: _h, ...keep } = s;
    localStorage.setItem(STORE_KEY, JSON.stringify(keep));
  }, [s]);

  useEffect(() => { track('session_started', { done, returning: s.signedIn }); }, []);
  useEffect(() => { if (done === 6) track('setup_finished'); }, [done === 6]);

  const tRef = useRef();
  useEffect(() => {
    if (!s.toast) return;
    clearTimeout(tRef.current);
    tRef.current = setTimeout(() => set({ toast: '' }), 2400);
  }, [s.toast]);

  const resetAll = () => {
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem('tobsar_events');
    window.location.hash = '';
    window.location.reload();
  };

  const logout = () => {
    track('logged_out');
    set({ signedIn: false, tour: null });
    setTab('home');
    setStack(['home']);
  };

  const restartTour = () => {
    if (!s.signedIn) return toast('Sign in first');
    set({ productList: [], steps: { ...s.steps, product: false }, tour: 0, npDraft: null });
    track('tour_started', { restart: true });
    setTab('home');
    setStack(['home']);
  };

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
        {pushR && (
          <PushBanner key={pushR.title + pushR.stepId} r={pushR} onClose={() => setPushR(null)}
            onTap={() => (pushR.viaChat ? (setPushR(null), go('inbox')) : openStep(pushR.stepId, 'push'))} />
        )}

        <div className={`screen ${isRoot ? 'root' : 'pushed'}`} key={top + stack.length}>
          {top === 'home' && <Home s={s} set={set} push={push} />}
          {top === 'inbox' && <Inbox go={go} s={s} openStep={openStep} />}
          {top === 'products' && <Products s={s} set={set} go={go} push={push} />}
          {top === 'sales' && <Sales toast={toast} />}
          {top === 'setup' && <SetupChecklist s={s} set={set} push={push} back={back} go={go} openHelp={openHelp} />}
          {top === 'channels' && <ConnectChannel s={s} set={set} back={back} openHelp={openHelp} />}
          {top === 'quickfacts' && <QuickFacts s={s} set={set} back={back} openHelp={openHelp} />}
          {top === 'testchat' && <TestChat s={s} set={set} back={back} push={push} />}
          {top === 'settings' && <SettingsScreen s={s} set={set} push={push} back={back} go={go} toast={toast} onLogout={logout} onDeleteAccount={resetAll} />}
          {top === 'businessprofile' && <BusinessProfile s={s} set={set} back={back} />}
          {top === 'productdetail' && <ProductDetail s={s} set={set} back={back} />}
          {top === 'newproduct' && <NewProduct s={s} set={set} back={back} go={go} />}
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

        {touring && <Spotlight index={s.tour} onNext={() => (TOUR[s.tour].last ? endTour(true) : set({ tour: s.tour + 1 }))} onSkip={() => endTour(false)} />}
        {s.help && <HelpSheet help={s.help} onClose={() => set({ help: null })} onChat={() => { set({ help: null }); track('support_opened'); go('inbox'); }} />}
        {!s.signedIn && <AuthScreen onDone={onAuth} />}
        <div className="homebar" />
      </div>
      <TestPanel s={s} onReset={resetAll} onRemind={sendReminder} onRestartTour={restartTour} />
    </div>
  );
}
