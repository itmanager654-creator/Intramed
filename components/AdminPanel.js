import BlogAdmin from '@/components/BlogAdmin';
'use client';
import { askConfirm } from '@/lib/dialog';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORIES } from '@/lib/categories';
import AdminHome from '@/components/AdminHome';
import AdminContent from '@/components/AdminContent';
import AdminNotify from '@/components/AdminNotify';
import { prepareImage } from '@/lib/clientImage';


const QUOTES = [
  'Every inquiry is a hospital waiting for help. Reply kindly and quickly.',
  'Small details build big trust. Keep every product page honest and clear.',
  'Good service is remembered longer than a good price.',
  'Your patients deserve the right device, on time. Let us make that happen.',
  'A fast reply today becomes a repeat order tomorrow.',
];
const greetingFor = (h) => (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night');
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.15;
    o.start(); o.stop(ctx.currentTime + 0.35);
  } catch {}
}

const api = async (res, method = 'GET', body, qs = '') => {
  const r = await fetch(`/api/admin/${res}/${qs}`, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
};

async function upload(file) {
  const fd = new FormData(); fd.append('file', await prepareImage(file));
  const r = await fetch('/api/admin/upload/', { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Upload failed');
  return j.url;
}

const EMPTY = { id: 0, category: 'Cardiology', name: '', spec: '', description: '', image_url: '', sort: 0, seo_title: '', seo_description: '', seo_keywords: '', hidden: false, is_featured: false, intro: '', features: '', specs: '', uses: '', faqs: '', brand: '', origin: '', reg_no: '', sizes: '', img_alt: '', packaging: '', sterilization: '', certifications: '' };

const IDLE_MS = 30 * 60 * 1000;

export default function AdminPanel() {
  // Auto logout after 30 minutes with no activity (touch, click, typing, scrolling).
  useEffect(() => {
    let t;
    const end = async () => {
      await fetch('/api/admin/logout/', { method: 'POST' }).catch(() => {});
      window.location.reload();
    };
    const reset = () => { clearTimeout(t); t = setTimeout(end, IDLE_MS); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'input'];
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, []);
  const [tab, setTab] = useState(() => (typeof window !== 'undefined' && window.localStorage.getItem('admin-tab')) || 'inquiries');
  useEffect(() => { try { window.localStorage.setItem('admin-tab', tab); } catch {} }, [tab]);
  const [listCat, setListCat] = useState('all');
  const [products, setProducts] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [alertMsg, setAlertMsg] = useState('');
  const [pendingDel, setPendingDel] = useState(null);
  const [greet, setGreet] = useState({ hi: 'Hello', quote: QUOTES[0] });
  useEffect(() => { const d = new Date(); setGreet({ hi: greetingFor(d.getHours()), quote: QUOTES[d.getDate() % QUOTES.length] }); }, []);
  const [form, setForm] = useState(EMPTY);
  const [gal, setGal] = useState({ category: 'Cardiology', caption: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const seen = useRef(null);

  const loadAll = useCallback(async () => {
    try {
      const [p, g, i] = await Promise.all([api('products'), api('gallery'), api('inquiries')]);
      setProducts(p); setGallery(g); setInquiries(i);
    } catch (e) { setMsg(e.message); }
  }, []);
  useEffect(() => { loadAll(); }, [loadAll]);

  // Check for new inquiries every 30s while the dashboard is open
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const list = await api('inquiries');
        setInquiries(list);
        const top = list[0]?.id || 0;
        if (seen.current !== null && top > seen.current && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('New inquiry', { body: `${list[0].name} — ${list[0].product || list[0].message.slice(0, 60)}` });
        }
        if (seen.current !== null && top > seen.current) {
          beep();
          setAlertMsg(`New inquiry from ${list[0].name}`);
          document.title = '(new) Admin dashboard';
        }
        seen.current = top;
      } catch {}
    }, 30000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (seen.current === null && inquiries.length) seen.current = inquiries[0].id; }, [inquiries]);

  const flashTimer = useRef(null);
  const flash = useCallback((m) => {
    setMsg(m); clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setMsg(''), /fail|error|unauthor|could not|invalid|required|only|must|not set|denied|missing|session/i.test(m) ? 10000 : 4000);
  }, []);
  const msgBad = /fail|error|unauthor|could not|invalid|required|only|must|not set|denied|missing|session/i.test(msg);
  const newCount = inquiries.filter((i) => i.status === 'new').length;

  async function saveProduct(e) {
    e.preventDefault(); setBusy(true);
    try {
      await api('products', form.id ? 'PUT' : 'POST', form);
      setForm(EMPTY); await loadAll(); flash('Product saved');
    } catch (err) { flash(err.message); }
    setBusy(false);
  }
  async function pickImage(e, set) {
    const f = e.target.files?.[0]; if (!f) return;
    setBusy(true);
    try { set(await upload(f)); } catch (err) { flash(err.message); }
    setBusy(false);
  }
  async function addGallery(e) {
    const f = e.target.files?.[0]; if (!f) return;
    setBusy(true);
    try { const url = await upload(f); await api('gallery', 'POST', { url, ...gal }); setGal({ ...gal, caption: '' }); await loadAll(); flash('Photo added'); }
    catch (err) { flash(err.message); }
    setBusy(false); e.target.value = '';
  }
  const del = async (res, id) => { if (!(await askConfirm({ title: 'Delete this item?', message: 'This cannot be undone.', confirmText: 'Delete', danger: true }))) return; try { await api(res, 'DELETE', null, `?id=${id}`); await loadAll(); } catch (e) { flash(e.message); } };
  const setStatus = async (id, status) => { await api('inquiries', 'PATCH', { id, status }); await loadAll(); };
  const logout = async () => { await fetch('/api/admin/logout/', { method: 'POST' }); window.location.reload(); };

  const tabBtn = (id, label) => <button onClick={() => setTab(id)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === id ? 'bg-brand text-white' : 'border border-line'}`}>{label}</button>;

  return (
    <div className="wrap section">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{greet.hi}, Mr Naeem</p>
          <h1 className="text-2xl font-extrabold md:text-3xl">Let's have tea together, Mr Naeem ☕</h1>
          <p className="mt-1 text-sm italic text-muted">“{greet.quote}”</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-outline !py-2" onClick={logout}>Log out</button>
        </div>
      </div>
      {pendingDel && (() => { const dp = products.find((x) => x.id === pendingDel); return (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setPendingDel(null)}>
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-700">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg>
            </div>
            <h3 className="text-xl font-extrabold">Delete this product?</h3>
            <p className="mt-2 text-sm text-muted"><b className="text-ink">{dp?.name?.replace(/\s*\(\s*\)/g, '') || 'This product'}</b> will be removed from the website and admin. This cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn btn-outline" onClick={() => setPendingDel(null)}>Cancel</button>
              <button className="btn bg-red-700 text-white hover:bg-red-600" onClick={async () => { const id = pendingDel; setPendingDel(null); try { await api('products', 'DELETE', null, `?id=${id}`); flash('Product deleted'); await loadAll(); } catch (e) { flash(e.message); } }}>Yes, delete</button>
            </div>
          </div>
        </div>
      ); })()}
      {alertMsg && (
        <button onClick={() => { setAlertMsg(''); document.title = 'Admin dashboard'; }} className="mb-6 w-full rounded-2xl bg-emerald-600 px-5 py-3 text-left font-semibold text-white shadow-lg">
          🔔 {alertMsg} · tap to dismiss
        </button>
      )}
      <AdminNotify flash={flash} />
      <div className="mb-6 flex flex-wrap gap-2">{tabBtn('blog', 'Blog')}{tabBtn('inquiries', `Inquiries${newCount ? ` (${newCount} new)` : ''}`)}{tabBtn('products', `Products (${products.length})`)}{tabBtn('gallery', `Gallery (${gallery.length})`)}{tabBtn('home', 'Homepage')}{tabBtn('content', 'Website text')}</div>
      {msg && (
        <button type="button" onClick={() => setMsg('')} role="status" className={`fixed left-4 right-4 top-20 z-50 mx-auto max-w-md rounded-xl px-4 py-3 text-left text-sm font-semibold shadow-xl ${msgBad ? 'bg-red-700 text-white' : 'bg-emerald-600 text-white'}`}>
          {msgBad ? '⚠ ' : '✓ '}{msg}
        </button>
      )}

      {tab === 'inquiries' && (
        <div className="grid gap-3">
          {inquiries.length === 0 && <p className="text-muted">No inquiries yet.</p>}
          {inquiries.map((i) => (
            <div key={i.id} className={`card p-4 ${i.status === 'new' ? 'border-brand' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{i.name} <span className="text-sm font-normal text-muted">· {new Date(i.created_at).toLocaleString()}</span></p>
                <span className="rounded-full bg-tint px-3 py-0.5 text-xs font-semibold text-brand">{i.status}</span>
              </div>
              {i.product && <p className="text-sm text-muted">Product: {i.product}</p>}
              <p className="mt-2 whitespace-pre-line text-sm">{i.message}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <a className="btn btn-primary !px-4 !py-1.5" href={`tel:${i.phone}`}>Call {i.phone}</a>
                <a className="btn btn-outline !px-4 !py-1.5" href={`https://wa.me/${i.phone.replace(/\D/g, '').replace(/^0/, '92')}`}>WhatsApp</a>
                {i.email && <a className="btn btn-outline !px-4 !py-1.5" href={`mailto:${i.email}`}>Email</a>}
                <button className="btn btn-outline !px-4 !py-1.5" onClick={() => setStatus(i.id, i.status === 'new' ? 'done' : 'new')}>{i.status === 'new' ? 'Mark done' : 'Mark new'}</button>
                <button className="btn btn-outline !px-4 !py-1.5" onClick={() => del('inquiries', i.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="mb-4 flex flex-wrap gap-2">
          {[['all', 'All products'], ...CATEGORIES.map((c) => [c.key, c.name])].map(([k, l]) => (
            <button key={k} onClick={() => setListCat(k)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${listCat === k ? 'border-brand bg-brand text-white' : 'border-line bg-surface'}`}>{l} ({k === 'all' ? products.length : products.filter((p) => p.category === k).length})</button>
          ))}
        </div>
      )}
      {tab === 'products' && (
        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
          <form onSubmit={saveProduct} className="card grid h-fit gap-3 p-5">
            <h2 className="font-bold">{form.id ? 'Edit product' : 'Add product'}</h2>
            <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select>
            <input className="field" required placeholder="Product name" value={form.name} id="fld-name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="field" placeholder="Specification (e.g. 6F, 100 cm)" value={form.spec} onChange={(e) => setForm({ ...form, spec: e.target.value })} />
            <textarea className="field" rows={4} placeholder="Description" value={form.description} id="fld-description" onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className={`rounded-xl border p-3 text-sm ${(() => { const m = [!form.image_url && 'product photo', !form.seo_title && 'meta title', !form.seo_description && 'meta description', !form.intro && 'short intro', !form.features && 'key features', !form.specs && 'specifications', !form.faqs && 'custom FAQs', !form.brand && 'brand']; return m.filter(Boolean).length ? 'border-red-300 bg-red-50 text-red-800' : 'border-emerald-300 bg-emerald-50 text-emerald-800'; })()}`}>
              {(() => { const m = [!form.image_url && 'product photo', !form.seo_title && 'meta title', !form.seo_description && 'meta description', !form.intro && 'short intro', !form.features && 'key features', !form.specs && 'specifications', !form.faqs && 'custom FAQs', !form.brand && 'brand'].filter(Boolean); return m.length ? <><b>High priority for ranking.</b> Still missing: {m.join(', ')}.</> : <><b>SEO complete.</b> All key fields are filled.</>; })()}
            </div>
            {(() => {
              const t = `${form.name} ${form.intro} ${form.description} ${form.seo_title} ${form.features}`;
              const fields = ['name', 'intro', 'description', 'seo_title', 'features'];
              const rules = [
                ['baloon', 'balloon'],
                ['gastroentology|gastroentorology', 'gastroenterology'],
                ['forcep\\b(?!s)', 'forceps'],
                ['diagnostic centre', 'remove it from products (it is a service, not a device)'],
              ];
              const bad = rules.filter(([w]) => new RegExp(w, 'i').test(t));
              return bad.length ? (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                  <b>Spelling check:</b>
                  <ul className="mt-2 grid gap-1">
                    {bad.map(([w, f]) => {
                      const fk = fields.find((k) => new RegExp(w, 'i').test(String(form[k] || ''))) || 'name';
                      return (
                        <li key={w}>
                          <button type="button" className="text-left underline" onClick={() => { const el = document.getElementById('fld-' + fk); el?.scrollIntoView({ behavior: 'smooth', block: 'center' }); el?.focus(); }}>
                            Go to {fk.replace('_', ' ')}: use "{f}"
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null;
            })()}
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#c4161c]" checked={!form.hidden} onChange={(e) => setForm({ ...form, hidden: !e.target.checked })} />Show this product on the website</label>
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[#c4161c]" checked={!!form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />Priority product (shows in the homepage Priority devices section)</label>
            <details className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer text-sm font-semibold text-brand">Google / SEO settings (optional)</summary>
              <p className="mt-2 text-xs text-muted">Leave empty and the website writes these automatically from the product name, speciality and description. Fill them only if you want to control the exact text shown on Google.</p>
              <div className="mt-3 grid gap-3">
                <label className="text-xs font-medium">Meta title <span className="text-muted">({(form.seo_title || '').length}/60, ideal under 60)</span>
                  <input className="field mt-1" maxLength={120} placeholder="e.g. Self Expandable Stent Supplier in Pakistan | IntraMed" value={form.seo_title || ''} id="fld-seo_title" onChange={(e) => setForm({ ...form, seo_title: e.target.value })} /></label>
                <label className="text-xs font-medium">Meta description <span className="text-muted">({(form.seo_description || '').length}/155)</span>
                  <textarea className="field mt-1" rows={3} maxLength={300} placeholder="One or two clear sentences: what it is, where it is used, how to order." value={form.seo_description || ''} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} /></label>
                <label className="text-xs font-medium">Keywords (comma separated, optional)
                  <input className="field mt-1" placeholder="e.g. self expandable stent Pakistan, biliary stent, ERCP devices" value={form.seo_keywords || ''} onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })} /></label>
              </div>
            </details>
            <details className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer text-sm font-semibold text-brand">Detailed product content (optional, for important products)</summary>
              <p className="mt-2 text-xs text-muted">Fill any of these to make this product page unique. Empty fields are skipped and the website uses its standard text.</p>
              <div className="mt-3 grid gap-3">
                <label className="text-xs font-medium">Short intro (2-3 lines, shown at the top of the product text)
                  <textarea className="field mt-1" rows={3} placeholder={"What it is, who uses it and why it matters."} value={form.intro || ''} id="fld-intro" onChange={(e) => setForm({ ...form, intro: e.target.value })} /></label>
                <label className="text-xs font-medium">Key features (one per line)
                  <textarea className="field mt-1" rows={4} placeholder={"Radiopaque marker\nFlexible shaft\nSingle-use and sterile"} value={form.features || ''} id="fld-features" onChange={(e) => setForm({ ...form, features: e.target.value })} /></label>
                <label className="text-xs font-medium">Specifications (one per line, Label: value)
                  <textarea className="field mt-1" rows={4} placeholder={"Diameter: 2.4 mm\nLength: 2300 mm\nMaterial: Stainless steel"} value={form.specs || ''} onChange={(e) => setForm({ ...form, specs: e.target.value })} /></label>
                <label className="text-xs font-medium">Uses / indications (one per line)
                  <textarea className="field mt-1" rows={3} placeholder={"Tissue sampling during endoscopy\nGI bleeding investigation"} value={form.uses || ''} onChange={(e) => setForm({ ...form, uses: e.target.value })} /></label>
                <label className="text-xs font-medium">Custom FAQs (one per line, Question? | Answer)
                  <textarea className="field mt-1" rows={4} placeholder={"Is it single-use? | Yes, it is sterile and single-use."} value={form.faqs || ''} onChange={(e) => setForm({ ...form, faqs: e.target.value })} /></label>
                <label className="text-xs font-medium">Certifications (CE, FDA, ISO, DRAP registration status)
                  <input className="field mt-1" placeholder="e.g. CE marked, ISO 13485, DRAP registered" value={form.certifications || ''} onChange={(e) => setForm({ ...form, certifications: e.target.value })} /></label>
                <label className="text-xs font-medium">Packaging (quantity per box)
                  <input className="field mt-1" placeholder="e.g. Box of 10, individually sealed" value={form.packaging || ''} onChange={(e) => setForm({ ...form, packaging: e.target.value })} /></label>
                <label className="text-xs font-medium">Sterilization method
                  <input className="field mt-1" placeholder="e.g. EO gas sterilized, or Gamma sterilized" value={form.sterilization || ''} onChange={(e) => setForm({ ...form, sterilization: e.target.value })} /></label>
                <label className="text-xs font-medium">Brand / manufacturer
                  <input className="field mt-1" placeholder={"e.g. Boston Scientific"} value={form.brand || ''} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></label>
                <label className="text-xs font-medium">Country of origin
                  <input className="field mt-1" placeholder={"e.g. Japan"} value={form.origin || ''} onChange={(e) => setForm({ ...form, origin: e.target.value })} /></label>
                <label className="text-xs font-medium">DRAP / registration number (if you have it)
                  <input className="field mt-1" placeholder={"e.g. ELI-00123"} value={form.reg_no || ''} onChange={(e) => setForm({ ...form, reg_no: e.target.value })} /></label>
                <label className="text-xs font-medium">Available sizes (comma separated)
                  <input className="field mt-1" placeholder={"e.g. 1.8 mm, 2.4 mm, 3.2 mm"} value={form.sizes || ''} onChange={(e) => setForm({ ...form, sizes: e.target.value })} /></label>
                <label className="text-xs font-medium">Image description for Google (optional)
                  <input className="field mt-1" placeholder={"e.g. Biopsy forceps with open jaws"} value={form.img_alt || ''} onChange={(e) => setForm({ ...form, img_alt: e.target.value })} /></label>
              </div>
            </details>
            <input className="field" type="number" placeholder="Sort order" value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value })} />
            <label className="text-sm font-medium">Photo<input type="file" accept="image/*" className="field mt-1" onChange={(e) => pickImage(e, (url) => setForm((f) => ({ ...f, image_url: url })))} /></label>
            {form.image_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={form.image_url} alt="" className="h-24 w-24 rounded-lg border border-line object-cover" />}
            <div className="flex gap-2"><button disabled={busy} className="btn btn-primary flex-1 disabled:opacity-60">{busy ? 'Please wait…' : 'Save product'}</button>{form.id ? <button type="button" className="btn btn-outline" onClick={() => setForm(EMPTY)}>Cancel</button> : null}</div>
          </form>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-surface2 text-muted"><tr><th className="p-3">Photo</th><th className="p-3">Name</th><th className="p-3">Category</th><th className="p-3"></th></tr></thead>
              <tbody>{products.filter((p) => listCat === 'all' || p.category === listCat).map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="p-3">{p.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_url} alt="" className="h-12 w-12 rounded object-cover" /> : '—'}</td>
                  <td className="p-3 font-medium">{p.name}</td><td className="p-3 text-muted">{p.category}</td>
                  <td className="whitespace-nowrap p-3 text-right"><button className="mr-3 text-brand" onClick={() => { setForm({ ...p, sort: p.sort ?? 0 }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button><button className="font-semibold text-red-700 hover:underline" onClick={() => setPendingDel(p.id)}>Delete</button></td>
                </tr>))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'home' && <AdminHome flash={flash} />}
      {tab === 'content' && <AdminContent flash={flash} />}

      {tab === 'blog' && <BlogAdmin />}
      {tab === 'gallery' && (
        <div>
          <div className="card mb-6 grid gap-3 p-5 sm:grid-cols-3">
            <select className="field" value={gal.category} onChange={(e) => setGal({ ...gal, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select>
            <input className="field" placeholder="Caption (optional)" value={gal.caption} onChange={(e) => setGal({ ...gal, caption: e.target.value })} />
            <input type="file" accept="image/*" className="field" disabled={busy} onChange={addGallery} />
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.map((g) => (
              <div key={g.id} className="card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.caption || ''} className="aspect-square w-full object-cover" />
                <div className="flex items-center justify-between p-2 text-xs text-muted"><span>{g.category}</span><button onClick={() => del('gallery', g.id)} className="text-brand">Delete</button></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
