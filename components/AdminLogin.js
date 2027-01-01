'use client';
import { useState } from 'react';
import PasswordField from '@/components/PasswordField';
import WrongPasswordAlert from '@/components/WrongPasswordAlert';

export default function AdminLogin() {
  const [err, setErr] = useState('');
  const [wrong, setWrong] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setErr('');
    const res = await fetch('/api/admin/login/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: new FormData(e.currentTarget).get('password') }) });
    if (res.ok) window.location.reload(); else { setErr('Wrong password'); setWrong(true); }
  }
  return (
    <div className="wrap section max-w-md">
      <WrongPasswordAlert open={wrong} onClose={() => setWrong(false)} />
      <form method="post" action="/api/admin/login/" onSubmit={submit} className="card grid gap-3 p-6">
        <h1 className="text-2xl font-bold">Admin login</h1>
        <PasswordField name="password" required placeholder="Password" autoComplete="current-password" />
        {err && <p role="alert" className="text-sm font-medium text-brand">{err}</p>}
        <button className="btn btn-primary">Log in</button>
      </form>
    </div>
  );
}
