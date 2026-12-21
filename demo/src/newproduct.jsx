import React, { useState, useEffect, useRef } from 'react';
import { Camera, Sparkles, ChevronDown, ChevronUp, Minus, Plus, Loader2, Info, Check } from 'lucide-react';
import { Header } from './ui.jsx';
import { track } from './analytics.js';
import { EXAMPLE_PRODUCT, ProductArt } from './tour.jsx';

/* ------------------------------------------------------------------ */
/* Add a product: 4 essentials on one screen, the rest is optional.    */
/*   1. photo (AI fills the name)   2. name   3. price   4. stock      */
/* Everything else lives under "More details" and is never required.   */
/* ------------------------------------------------------------------ */

const CATEGORIES = ['Fashion', 'Beauty', 'Electronics', 'Home', 'Food', 'Other'];
const CONDITIONS = ['New', 'Like new', 'Used'];
const COLORS = [['Black', '#111'], ['White', '#fff'], ['Grey', '#9aa1ad'], ['Navy', '#1e2a5a'], ['Red', '#e5383b'], ['Blue', '#2563eb'], ['Green', '#22a55b']];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const TAGS = ['New arrival', 'Sale', 'Featured', 'Khmer', 'Handmade', 'COD', 'Bestseller'];

export function NewProduct({ s, set, back, go }) {
  // A draft (the tour's example product) arrives pre-filled and is consumed once.
  const [d] = useState(() => s.npDraft || {});
  useEffect(() => { if (s.npDraft) set({ npDraft: null }); }, []);
  const isExample = !!d.example;

  const [phase, setPhase] = useState(isExample ? 'done' : 'empty'); // empty | reading | done | manual
  const [aiFilled, setAiFilled] = useState(isExample);
  const [more, setMore] = useState(false);
  const [title, setTitle] = useState(d.title || '');
  const [price, setPrice] = useState(d.price || '');
  const [stock, setStock] = useState(d.stock ?? 1);
  const [desc, setDesc] = useState(d.desc || '');
  const [brand, setBrand] = useState(d.brand || '');
  const [category, setCategory] = useState(d.category || '');
  const [condition, setCondition] = useState(d.condition || '');
  const [tags, setTags] = useState(d.tags || []);
  const [colors, setColors] = useState(d.colors || []);
  const [sizes, setSizes] = useState(d.sizes || []);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const tog = (arr, setArr, v) => setArr(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const hasName = title.trim().length > 0;
  const hasPrice = Number(price) > 0;
  const ready = hasName && hasPrice;

  // Demo only: a real build would send the photo to the AI. Here we fill in a sample.
  const addPhoto = () => {
    setPhase('reading');
    track('photo_added', { demo: true });
    timer.current = setTimeout(() => {
      setTitle(EXAMPLE_PRODUCT.title);
      setDesc(EXAMPLE_PRODUCT.desc);
      setCategory(EXAMPLE_PRODUCT.category);
      setColors(EXAMPLE_PRODUCT.colors);
      setAiFilled(true);
      setPhase('done');
    }, 1300);
  };

  const create = () => {
    if (!ready) return set({ toast: hasName ? 'Add a price so your AI can quote it' : 'Add a product name first' });
    const product = {
      id: Date.now(), title: title.trim(), desc, brand, tags, price, stock, colors, sizes,
      category, sub: d.sub || '', condition, example: isExample,
    };
    set({
      productList: [product, ...s.productList], steps: { ...s.steps, product: true },
      toast: isExample ? 'Example created. Delete it anytime.' : 'Product created',
    });
    track('product_created', { example: isExample, ai_filled: aiFilled, used_more: more });
    if (!s.steps.product) track('step_completed', { step: 'product' });
    go('products');
  };

  const label = !hasName ? 'Add a product name' : !hasPrice ? 'Add a price' : 'Create product';

  return (
    <>
      <Header title="Add a product" onBack={back} backIcon="close" />
      <div className="scroll np2">
        <div data-tour="np-example">
          {isExample && <div className="exbanner"><Sparkles size={14} /> Example product. Edit anything, or delete it later.</div>}

          {phase === 'empty' && (
            <>
              <button className="np2-photo" onClick={addPhoto}>
                <span className="np2-cam"><Camera size={26} color="#fff" /></span>
                <b>Take a photo</b>
                <small>AI writes the name and details for you</small>
              </button>
              <div className="np2-alt">
                <button onClick={addPhoto}>Choose from gallery</button>
                <button onClick={() => { setPhase('manual'); track('np_type_manually'); }}>Type it myself</button>
              </div>
            </>
          )}
          {phase === 'reading' && (
            <div className="np2-photo reading"><Loader2 size={28} className="spin" color="#1f4fe6" /><b>AI is reading your photo…</b><small>A few seconds</small></div>
          )}
          {phase === 'done' && (
            <div className="np2-done">
              <ProductArt size={56} radius={12} />
              <div className="grow"><b>1 photo added</b><small className="muted">AI filled in the name and details. Check them below.</small></div>
              <Check size={18} color="#16a34a" />
            </div>
          )}
          {phase === 'manual' && (
            <button className="np2-addlater" onClick={addPhoto}><Camera size={15} /> Add a photo (optional)</button>
          )}

          <label className="np2-l">Product name {aiFilled && <i className="np2-ai">AI</i>}</label>
          <input className="np2-in" placeholder="e.g. Red cotton dress" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="np2-two" data-tour="np-price">
          <div>
            <label className="np2-l">Price</label>
            <div className="np2-in price"><span>$</span><input value={price} placeholder="0.00" inputMode="decimal" onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ''))} /></div>
          </div>
          <div>
            <label className="np2-l">In stock</label>
            <div className="np2-in stepper">
              <button onClick={() => setStock(Math.max(0, stock - 1))} disabled={stock === 0} aria-label="Less"><Minus size={15} /></button>
              <b>{stock}</b>
              <button onClick={() => setStock(stock + 1)} aria-label="More"><Plus size={15} /></button>
            </div>
          </div>
        </div>
        <p className="np2-hint"><Info size={12} /> Your AI only quotes the price and stock you set here.</p>

        <button className={`np2-more ${more ? 'open' : ''}`} onClick={() => { setMore(!more); if (!more) track('np_more_opened'); }}>
          <span className="grow"><b>More details</b><small className="muted">Optional · category, sizes, colours. Add later.</small></span>
          {more ? <ChevronUp size={18} color="#6b7280" /> : <ChevronDown size={18} color="#6b7280" />}
        </button>

        {more && (
          <div className="np2-moreb">
            <label className="np2-l">Category {aiFilled && category && <i className="np2-ai">AI</i>}</label>
            <div className="tagwrap">{CATEGORIES.map((c) => <button key={c} className={`ptag ${category === c ? 'on' : ''}`} onClick={() => setCategory(category === c ? '' : c)}>{c}</button>)}</div>

            <label className="np2-l">Condition</label>
            <div className="tagwrap">{CONDITIONS.map((c) => <button key={c} className={`ptag ${condition === c ? 'on' : ''}`} onClick={() => setCondition(condition === c ? '' : c)}>{c}</button>)}</div>

            <label className="np2-l">Sizes</label>
            <div className="tagwrap">{SIZES.map((z) => <button key={z} className={`ptag sz ${sizes.includes(z) ? 'on' : ''}`} onClick={() => tog(sizes, setSizes, z)}>{z}</button>)}</div>

            <label className="np2-l">Colours {aiFilled && colors.length > 0 && <i className="np2-ai">AI</i>}</label>
            <div className="tagwrap">{COLORS.map(([n, c]) => (
              <button key={n} className={`ptag ${colors.includes(n) ? 'on' : ''}`} onClick={() => tog(colors, setColors, n)}><i className="cdot" style={{ background: c }} /> {n}</button>
            ))}</div>

            <label className="np2-l">Good to tell customers</label>
            <div className="tagwrap">{TAGS.map((t) => <button key={t} className={`ptag ${tags.includes(t) ? 'on' : ''}`} onClick={() => tog(tags, setTags, t)}>{t}</button>)}</div>

            <label className="np2-l">Brand</label>
            <input className="np2-in" placeholder="Brand on the item" value={brand} onChange={(e) => setBrand(e.target.value)} />

            <label className="np2-l">Description</label>
            <textarea className="np2-in area" rows={3} placeholder="Anything else customers ask. Add only what is true." value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
        )}
      </div>

      <div className="np2-foot">
        <button className={`np2-btn ${ready ? 'ready' : ''}`} data-tour="np-create" onClick={create}>{label}</button>
      </div>
    </>
  );
}
