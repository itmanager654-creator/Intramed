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
      <div className="wrap">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">Blog</p>
        <h1 className="mb-10 text-3xl font-extrabold md:text-5xl">Guides for hospitals and cath-labs</h1>
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}/`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
              <div className="aspect-[16/9] overflow-hidden bg-surface2">
                {p.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-sm text-muted">IntraMed Solution</div>}
              </div>
              <div className="p-5">
                <p className="text-xs text-muted">{new Date(p.published_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi' })}</p>
                <h2 className="mt-1 text-xl font-bold group-hover:text-brand">{p.title}</h2>
                <p className="mt-2 text-sm text-muted">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-10 text-sm text-muted">Questions about a product? <a href={`${SITE.url}/contact/`} className="font-semibold text-brand hover:underline">Contact IntraMed Solution</a>.</p>
      </div>
    </section>
  );
}
