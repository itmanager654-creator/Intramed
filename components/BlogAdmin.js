'use client';
import { useEffect, useState } from 'react';
import { prepareImage } from '@/lib/clientImage';

const EMPTY = { id: 0, title: '', excerpt: '', body: '', image_url: '', author: 'IntraMed Solution', published: true };

async function call(method, body, qs = '') {
  const r = await fetch(`/api/admin/posts/${qs}`, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}

// Admin > Blog: write, edit, publish or hide posts. Photos are uploaded and stored with the site.
export default function BlogAdmin() {
  const [posts, setPosts] = useState([]);
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => fetch('/api/admin/posts/').then((r) => r.json()).then(setPosts).catch(() => setMsg('Could not load posts'));
  useEffect(() => { load(); }, []);

  async function upload(file) {
    setBusy(true); setMsg('Uploading photo…');
    try {
      const fd = new FormData(); fd.append('file', await prepareImage(file));
      const r = await fetch('/api/admin/upload/', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Upload failed');
      setF({ ...f, image_url: j.url }); setMsg('Photo uploaded');
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  }

  async function save(e) {
    e.preventDefault(); setBusy(true); setMsg('');
    try {
      if (f.id) await call('PUT', f);
      else await call('POST', f);
      setF(EMPTY); await load(); setMsg('Saved. The post is live on the website.');
    } catch (x) { setMsg(x.message); }
    setBusy(false);
  }

  async function remove(p) {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try { await call('DELETE', null, `?id=${p.id}`); await load(); setMsg('Post deleted'); } catch (x) { setMsg(x.message); }
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="card grid gap-4 p-5">
        <h2 className="text-lg font-bold">{f.id ? 'Edit post' : 'New blog post'}</h2>
        <input className="field" placeholder="Title" value={f.title} onChange={set('title')} required />
        <textarea className="field" rows={2} placeholder="Short summary (shown on the blog list and to Google)" value={f.excerpt} onChange={set('excerpt')} />
        <textarea className="field" rows={14} placeholder={'Write the article. Leave a blank line between paragraphs. Start a heading line with ## .'} value={f.body} onChange={set('body')} />
        <div className="flex flex-wrap items-center gap-3">
          <label className="btn btn-outline cursor-pointer !py-2 text-sm">Add photo<input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
          {f.image_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={f.image_url} alt="" className="h-16 w-24 rounded border border-line object-cover" />}
        </div>
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={f.published} onChange={set('published')} />Published (visible on the website)</label>
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} className="btn btn-primary disabled:opacity-60">{f.id ? 'Update post' : 'Publish post'}</button>
          {f.id ? <button type="button" className="btn btn-outline" onClick={() => setF(EMPTY)}>Cancel edit</button> : null}
        </div>
        {msg && <p className="text-sm text-muted">{msg}</p>}
      </form>

      <div className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-lg font-bold">All posts ({posts.length})</h2>
        <ul className="divide-y divide-line text-sm">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span><b>{p.title}</b> <span className="text-muted">{p.published ? '' : '(hidden)'}</span></span>
              <span className="flex gap-3">
                <a href={`/blog/${p.slug}/`} className="text-muted hover:text-brand" target="_blank" rel="noreferrer">View</a>
                <button className="font-semibold text-brand" onClick={() => { setF({ id: p.id, title: p.title, excerpt: p.excerpt, body: p.body, image_url: p.image_url, author: p.author, published: p.published }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
                <button className="text-red-700" onClick={() => remove(p)}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
        {posts.length === 0 && <p className="text-sm text-muted">No posts yet.</p>}
      </div>
    </div>
  );
}
