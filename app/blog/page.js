import Link from 'next/link';
import { queryStrict } from '@/lib/db';
import { ensureBlog } from '@/lib/blog';
import { buildMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = buildMeta({
  title: 'Medical Devices Blog: Buying Guides and Procedure Tips | IntraMed Solution',
  description: 'Practical guides for hospitals, cath-labs and clinics in Pakistan: how to choose guidewires, endoscopy accessories and other disposable devices, and what to check before you buy.',
  path: '/blog/',
});

export default async function BlogIndex() {
  await ensureBlog();
  const posts = await queryStrict`select slug, title, excerpt, image_url, published_at from posts where published = true order by published_at desc`;
  return (
    <section className="section">
      <div className="wrap max-w-4xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">Blog</p>
        <h1 className="mb-8 text-3xl font-extrabold md:text-4xl">Choose an article to read</h1>
        <ul className="grid grid-cols-1 gap-3">
          {posts.map((p) => (
            <li key={p.slug} className="min-w-0">
              <Link href={`/blog/${p.slug}/`} className="card group flex min-w-0 items-center gap-4 p-3 transition hover:border-brand hover:shadow-lg">
                <span className="grid h-16 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface2 md:h-20 md:w-28">
                  {p.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="text-[10px] font-semibold text-brand">IntraMed</span>}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted">{new Date(p.published_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi' })}</span>
                  <span className="block break-words text-base font-bold leading-snug group-hover:text-brand md:text-lg">{p.title}</span>
                  <span className="mt-0.5 block line-clamp-1 text-sm text-muted">{p.excerpt}</span>
                </span>
                <span className="hidden shrink-0 text-sm font-semibold text-brand md:block">Read →</span>
              </Link>
            </li>
          ))}
        </ul>
        {posts.length === 0 && <p className="text-muted">No articles yet.</p>}
        <p className="mt-10 text-sm text-muted">Questions about a product? <a href={`${SITE.url}/contact/`} className="font-semibold text-brand hover:underline">Contact IntraMed Solution</a>.</p>
      </div>
    </section>
  );
}
