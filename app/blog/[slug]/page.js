import Link from 'next/link';
import { notFound } from 'next/navigation';
import { queryStrict } from '@/lib/db';
import { ensureBlog } from '@/lib/blog';
import { buildMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

export const dynamic = 'force-dynamic';

async function loadPost(slug) {
  await ensureBlog();
  const rows = await queryStrict`select * from posts where slug = ${slug} and published = true limit 1`;
  return rows[0] || null;
}

export async function generateMetadata({ params }) {
  const p = await loadPost(params.slug);
  if (!p) return {};
  return buildMeta({
    title: `${p.title} | IntraMed Solution`,
    description: p.excerpt,
    path: `/blog/${p.slug}/`,
    image: p.image_url || undefined,
  });
}

export default async function BlogPost({ params }) {
  const p = await loadPost(params.slug);
  if (!p) notFound();
  const url = `${SITE.url}/blog/${p.slug}/`;
  const blocks = String(p.body).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <article className="section">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, url, mainEntityOfPage: url,
        datePublished: new Date(p.published_at).toISOString(), dateModified: new Date(p.published_at).toISOString(),
        image: p.image_url || undefined, author: { '@type': 'Organization', name: p.author || SITE.name }, publisher: { '@id': `${SITE.url}/#organization` }, inLanguage: 'en' }} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE.url}/blog/` },
        { '@type': 'ListItem', position: 3, name: p.title, item: url }] }} />
      <div className="wrap max-w-3xl">
        <p className="text-sm text-muted"><Link href="/" className="hover:text-brand">Home</Link> / <Link href="/blog/" className="hover:text-brand">Blog</Link></p>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">{p.title}</h1>
        <p className="mt-3 text-sm text-muted">{new Date(p.published_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'long', year: 'numeric' })} · {p.author || SITE.name}</p>
        {p.image_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_url} alt={p.title} className="mt-6 w-full rounded-2xl object-cover" />}
        <div className="prose-im mt-8 space-y-5 text-[17px] leading-relaxed text-ink">
          {blocks.map((b, i) => (b.startsWith('## ') ? <h2 key={i} className="mt-8 text-2xl font-bold">{b.slice(3)}</h2> : <p key={i} className="whitespace-pre-line">{b}</p>))}
        </div>
        <div className="mt-12 rounded-2xl border border-line bg-surface p-6">
          <p className="font-semibold">Need devices for your hospital or cath-lab?</p>
          <p className="mt-1 text-sm text-muted">Send an inquiry or WhatsApp {SITE.phone} for availability and a written quotation.</p>
          <Link href="/contact/" className="btn btn-primary mt-4 inline-flex">Send inquiry</Link>
        </div>
      </div>
    </article>
  );
}
