'use client';
import { askConfirm } from '@/lib/dialog';
import { useCallback, useEffect, useState } from 'react';
import { prepareImage } from '@/lib/clientImage';

const KINDS = {
  featured: { label: 'Featured products', fields: [['title', 'Title'], ['tag', 'Tag (e.g. Cardiology)'], ['description', 'Description']], img: 'image_url', name: 'title' },
  partners: { label: 'Vendors / Manufacturers (logos)', fields: [['name', 'Name'], ['description', 'Short description']], img: 'logo_url', name: 'name' },
  clients: { label: 'Clients (logos)', fields: [['label', 'Client name']], img: 'logo_url', name: 'label' },
};

async function call(res, method = 'GET', body, qs = '') {
  const r = await fetch(`/api/admin/${res}/${qs}`, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}

async function uploadImage(file) {
  const fd = new FormData(); fd.append('file', await prepareImage(file));
  const r = await fetch('/api/admin/upload/', { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Upload failed (${r.status})`);
  return j.url;
}

function Section({ kind, flash }) {
  const [editId, setEditId] = useState(null);
  const [edit, setEdit] = useState({});
  const cfg = KINDS[kind];
  const [rows, setRows] = useState([]);
  const [vals, setVals] = useState({});
  const [img, setImg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { setRows(await call(kind)); } catch (e) { flash(e.message); } }, [kind, flash]);
  useEffect(() => { load(); }, [load]);

  const [up, setUp] = useState({ state: 'idle', text: '' });

  async function pick(e) {
    const f = e.target.files?.[0]; if (!f) return;
    setBusy(true); setImg(''); setUp({ state: 'busy', text: 'Uploading logo…' });
    try {
      const url = await uploadImage(f);
      setImg(url); setUp({ state: 'ok', text: 'Logo uploaded ✓' });
    } catch (err) { setUp({ state: 'bad', text: err.message }); flash(err.message); }
    setBusy(false);
  }
  async function add(e) {
    e.preventDefault();
    if (!img && !(await askConfirm({ title: 'No logo selected', message: 'Add this item without a logo?', confirmText: 'Add anyway' }))) return;
    setBusy(true);
    try {
      await call(kind, 'POST', { ...vals, [cfg.img]: img, sort: rows.length });
      setVals({}); setImg(''); setUp({ state: 'idle', text: '' }); e.target.reset(); await load(); flash('Saved');
    } catch (err) { flash(err.message); }
    setBusy(false);
  }
  async function changeLogo(id, e) {
    const f = e.target.files?.[0]; if (!f) return;
    flash('Uploading logo…');
    try {
      const url = await uploadImage(f);
      await call(kind, 'PUT', { id, url });
      await load(); flash('Logo updated');
    } catch (err) { flash(err.message); }
    e.target.value = '';
  }
  async function del(id) { if (!(await askConfirm({ title: 'Delete this item?', message: 'This cannot be undone.', confirmText: 'Delete', danger: true }))) return; try { await call(kind, 'DELETE', null, `?id=${id}`); await load(); } catch (e) { flash(e.message); } }

  return (
    <div className="card p-5">
      <h2 className="mb-3 font-bold">{cfg.label} ({rows.length})</h2>
      <form onSubmit={add} className="mb-4 grid gap-2 sm:grid-cols-2">
        {cfg.fields.map(([k, label], i) => (
          <input key={k} className={`field ${i === 0 ? '' : ''}`} required={i === 0} placeholder={label} value={vals[k] || ''} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
        ))}
        <input type="file" accept="image/*" className="field" onChange={pick} />
        <button disabled={busy} className="btn btn-primary !py-2 disabled:opacity-60">{busy ? 'Please wait…' : 'Add'}</button>
        {up.state !== 'idle' && (
          <div className={`flex items-center gap-3 text-sm font-medium sm:col-span-2 ${up.state === 'bad' ? 'text-red-700' : up.state === 'ok' ? 'text-emerald-600' : 'text-muted'}`}>
            {img && /* eslint-disable-next-line @next/next/no-img-element */ <img src={img} alt="Preview" className="h-14 w-14 rounded border border-line bg-white object-contain p-1" />}
            <span>{up.state === 'bad' ? `⚠ ${up.text}` : up.text}</span>
          </div>
        )}
      </form>
      <ul className="grid gap-2">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-line p-2 text-sm">
            {r[cfg.img] ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r[cfg.img]} alt="" className="h-10 w-10 rounded border border-line bg-white object-contain" /> : <span className="grid h-10 w-10 place-items-center rounded bg-surface2 text-xs text-muted">—</span>}
            <span className="flex-1 font-medium">{r[cfg.name]}</span>
            {kind === 'featured' && <button type="button" className="text-xs font-semibold text-brand hover:underline" onClick={() => { setEditId(r.id); setEdit({ title: r.title || '', tag: r.tag || '', description: r.description || '' }); }}>Edit</button>}
            <label className="cursor-pointer text-xs font-medium text-brand">{r[cfg.img] ? 'Change logo' : 'Add logo'}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => changeLogo(r.id, e)} />
            </label>
            <button className="text-muted hover:text-brand" onClick={() => del(r.id)}>Delete</button>
          {kind === 'featured' && editId === r.id && (
            <div className="basis-full space-y-2 border-t border-line pt-3">
              <input className="field" placeholder="Title" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
              <input className="field" placeholder="Tag (e.g. Cardiology)" value={edit.tag} onChange={(e) => setEdit({ ...edit, tag: e.target.value })} />
              <textarea className="field" rows={3} placeholder="Short description (shown behind Read more)" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
              <div className="flex gap-2">
                <button type="button" className="btn btn-primary !py-2 text-sm" onClick={async () => { try { await call(kind, 'PUT', { id: editId, ...edit }); setEditId(null); await load(); flash('Featured product saved'); } catch (err) { flash(err.message); } }}>Save</button>
                <button type="button" className="btn btn-outline !py-2 text-sm" onClick={() => setEditId(null)}>Cancel</button>
              </div>
            </div>
          )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminHome({ flash }) {
  return <div className="grid gap-6 lg:grid-cols-3">{Object.keys(KINDS).map((k) => <Section key={k} kind={k} flash={flash} />)}</div>;
}
