import { ensureBlog } from '@/lib/blog';
import { query, ensureProductSeo } from '@/lib/db';
import { CATEGORIES, getCategoryByKey } from '@/lib/categories';
import { SITE } from '@/lib/site';

// Always built fresh from the database: add products in /admin/ and they appear here automatically.
export const dynamic = 'force-dynamic';

export default async function sitemap() {
  await ensureProductSeo();
  const products = await query`select category, slug, created_at from products where hidden = false order by id`;
  const dateOf = (p) => new Date(p.created_at);
  const latest = (list) => list.length ? new Date(Math.max(...list.map((p) => dateOf(p).getTime()))) : new Date('2026-01-01');
  const all = latest(products);

  const base = [
    { url: `${SITE.url}/`, lastModified: all, changeFrequency: 'weekly', priority: 1 },
    ...CATEGORIES.map((c) => ({
      url: `${SITE.url}/${c.slug}/`,
      lastModified: latest(products.filter((p) => p.category === c.key)),
      changeFrequency: 'weekly', priority: 0.9,
    })),
    { url: `${SITE.url}/about/`, lastModified: all, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/gallery/`, lastModified: all, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE.url}/contact/`, lastModified: all, changeFrequency: 'monthly', priority: 0.6 },
  ];

  const productUrls = products.map((p) => {
    const c = getCategoryByKey(p.category);
    return c ? { url: `${SITE.url}/${c.slug}/${p.slug}/`, lastModified: dateOf(p), changeFrequency: 'monthly', priority: 0.8 } : null;
  }).filter(Boolean);
  await ensureBlog();
  const posts = await query`select slug, published_at from posts where published = true`;
  const blogUrls = [{ url: `${SITE.url}/what-we-learned/`, lastModified: all, changeFrequency: 'monthly', priority: 0.5 }, { url: `${SITE.url}/blog/`, lastModified: all, changeFrequency: 'weekly', priority: 0.6 }, ...posts.map((p) => ({ url: `${SITE.url}/blog/${p.slug}/`, lastModified: new Date(p.published_at), changeFrequency: 'monthly', priority: 0.6 }))];
  return [...base, ...productUrls, ...blogUrls];
}
