import Link from 'next/link';
import { query, ensureProductSeo } from '@/lib/db';
import { getCategoryByKey } from '@/lib/categories';

// Shared internal-link block: a card grid of product links (image + name + category).
// Links are plain <a href> so Google can follow them without JavaScript.
export function DeviceCard({ p }) {
  const c = getCategoryByKey(p.category);
  if (!c) return null;
  return (
    <Link href={`/${c.slug}/${p.slug}/`} className="card group flex items-center gap-3 p-3 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-card">
      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white">
        {p.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-contain" /> : <span className="text-xs text-muted">{c.name.slice(0, 2)}</span>}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold group-hover:text-brand">{p.name}</span>
        <span className="block text-xs text-muted">{c.name} device</span>
      </span>
    </Link>
  );
}

export function DeviceGrid({ items, cols = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  if (!items.length) return null;
  return <div className={`grid gap-3 ${cols}`}>{items.map((p) => <DeviceCard key={`${p.category}-${p.slug}`} p={p} />)}</div>;
}

// Newest products across ALL specialities, so every new device gets links from the homepage.
export async function LatestDevices({ limit = 6, exclude = null, title = 'Newest devices', eyebrow = 'Just added' }) {
  await ensureProductSeo();
  const rows = await query`select slug, name, category, image_url from products where hidden = false order by id desc limit ${limit + 2}`;
  const items = rows.filter((r) => !(exclude && r.slug === exclude.slug && r.category === exclude.category)).slice(0, limit);
  if (!items.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">{eyebrow}</p>
        <h2 className="mb-8 text-3xl font-bold md:text-4xl">{title}</h2>
        <DeviceGrid items={items} cols="sm:grid-cols-2 lg:grid-cols-3" />
      </div>
    </section>
  );
}

// Product page: same-speciality devices first, filled up from other specialities, plus category links.
export async function RelatedDevices({ product, category }) {
  await ensureProductSeo();
  const same = await query`select slug, name, category, image_url from products where category = ${category.key} and id <> ${product.id} and hidden = false order by sort, id limit 6`;
  let items = same;
  if (items.length < 6) {
    const more = await query`select slug, name, category, image_url from products where category <> ${category.key} and hidden = false order by id desc limit ${6 - items.length}`;
    items = [...items, ...more];
  }
  if (!items.length) return null;
  return (
    <div>
      <h2 className="mb-3 text-xl font-bold">Related medical devices</h2>
      <DeviceGrid items={items} cols="sm:grid-cols-2" />
    </div>
  );
}

// Homepage block for products flagged as priority in admin.
// Compact cards: image and name only. The description opens with "Read more", so the page stays short.
export async function FeaturedDevices() {
  await ensureProductSeo();
  const rows = await query`select slug, name, category, image_url, intro, description from products where is_featured = true and hidden = false order by sort, id limit 12`;
  const items = rows.filter((r) => getCategoryByKey(r.category));
  if (!items.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">Priority devices</p>
        <h2 className="mb-8 text-3xl font-bold md:text-4xl">Most requested devices</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => {
            const c = getCategoryByKey(p.category);
            const full = String(p.intro || p.description || '').trim();
            return (
              <article key={`${p.category}-${p.slug}`} className="card flex flex-col p-4">
                <Link href={`/${c.slug}/${p.slug}/`} className="group block">
                  <span className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border border-line bg-white">
                    {p.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-contain transition duration-300 group-hover:scale-105" /> : <span className="text-sm text-muted">{c.name}</span>}
                  </span>
                  <span className="mt-3 block text-sm font-semibold group-hover:text-brand">{p.name.replace(/\s*\(\s*\)/g, '')}</span>
                  <span className="block text-xs text-muted">{c.name} device</span>
                </Link>
                {full && (
                  <details className="group/rm mt-3">
                    <summary className="inline-flex cursor-pointer list-none items-center text-sm font-semibold text-brand hover:underline">
                      <span className="group-open/rm:hidden">Read more</span>
                      <span className="hidden group-open/rm:inline">Read less</span>
                    </summary>
                    <p className="mt-2 whitespace-pre-line text-sm text-muted">{full}</p>
                  </details>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
