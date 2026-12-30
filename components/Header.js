'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [
  ['/', 'Home'],
  ['/gastroenterology-devices/', 'Gastroenterology'],
  ['/cardiology-devices/', 'Cardiology'],
  ['/urology-devices/', 'Urology'],
  ['/vascular-devices/', 'Vascular'],
  ['/about/', 'About'],
  ['/blog/', 'Blog'],
  ['/what-we-learned/', 'What we learned'],
  ['/gallery/', 'Gallery'],
  ['/contact/', 'Contact'],
];

export default function Header() {
  // After 30 seconds with no activity the logo spins in 3D once; any touch or click stops it.
  const [spin, setSpin] = useState(false);
  useEffect(() => {
    let t;
    const arm = () => { clearTimeout(t); setSpin(false); t = setTimeout(() => setSpin(true), 30000); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    evs.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, arm)); };
  }, []);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href) => (href === '/' ? path === '/' : path.startsWith(href));

  function toggleTheme() {
    const dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="IntraMed Solution home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="logo-stage"><img src="/logo.png" alt="IntraMed Solution logo" className={`h-10 w-auto logo-3d ${spin ? 'is-spinning' : ''}`} /></span>
        </Link>
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={`rounded-lg px-2.5 py-2 text-sm font-medium transition ${active(href) ? 'bg-tint text-brand' : 'text-muted hover:text-ink'}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} aria-label="Toggle dark mode" className="grid h-10 w-10 place-items-center rounded-lg border border-line text-lg">◐</button>
          <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="burger grid h-10 w-10 place-items-center rounded-lg border border-line xl:hidden" data-open={open ? 'true' : 'false'}>
            <span className="burger-bars" aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
      </div>
      <div className={`mobile-menu xl:hidden ${open ? 'is-open' : ''}`}>
        <div className="overflow-hidden">
          <nav className="wrap flex flex-col gap-1 pb-4" aria-label="Mobile">
            {LINKS.map(([href, label], i) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} style={{ '--d': `${i * 45}ms` }} className={`menu-link rounded-lg px-3 py-2.5 text-sm font-medium ${active(href) ? 'bg-tint text-brand' : 'text-ink'}`}>{label}</Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
