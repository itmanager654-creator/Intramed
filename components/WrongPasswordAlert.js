'use client';

// Shown after a wrong password. A playful devil character, styled as part of the site (not a browser popup).
export default function WrongPasswordAlert({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="wrong-pw-title" onClick={(e) => e.stopPropagation()}
        className="acc-pop w-full max-w-sm rounded-3xl bg-zinc-950 p-6 text-center text-white shadow-2xl">
        <svg viewBox="0 0 200 200" className="mx-auto h-40 w-40" aria-hidden="true">
          <path d="M42 70 C 30 40, 38 14, 58 10 C 62 34, 70 48, 82 56 Z" fill="#7a0b10" />
          <path d="M158 70 C 170 40, 162 14, 142 10 C 138 34, 130 48, 118 56 Z" fill="#7a0b10" />
          <circle cx="100" cy="108" r="66" fill="#c81d25" />
          <ellipse cx="76" cy="96" rx="14" ry="10" fill="#ffd34d" />
          <ellipse cx="124" cy="96" rx="14" ry="10" fill="#ffd34d" />
          <circle cx="80" cy="97" r="5" fill="#1b0303" />
          <circle cx="120" cy="97" r="5" fill="#1b0303" />
          <path d="M62 80 L 88 88 M138 80 L 112 88" stroke="#1b0303" strokeWidth="5" strokeLinecap="round" />
          <path d="M58 128 Q 100 176 142 128 Q 100 146 58 128 Z" fill="#1b0303" />
          <path d="M70 134 L 76 146 L 82 134 M92 138 L 98 150 L 104 138 M114 138 L 120 150 L 126 134" fill="#fff" />
        </svg>
        <h2 id="wrong-pw-title" className="mt-2 text-2xl font-extrabold">We caught you, thief!</h2>
        <p className="mt-2 text-sm text-zinc-300">That password is wrong. This area is for IntraMed staff only.</p>
        <button onClick={onClose} className="mt-5 w-full rounded-xl bg-red-600 py-3 font-bold transition hover:bg-red-500">Try again</button>
      </div>
    </div>
  );
}
