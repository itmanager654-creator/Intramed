import { queryStrict } from '@/lib/db';
import { SEEDS } from '@/lib/blogSeeds';

let ready = false;

// Creates the posts table on first use and adds the two starter articles if the table is empty.
export async function ensureBlog() {
  if (ready) return;
  await queryStrict`create table if not exists posts (
    id serial primary key,
    slug text unique not null,
    title text not null,
    excerpt text not null default '',
    body text not null default '',
    image_url text not null default '',
    author text not null default 'IntraMed Solution',
    published boolean not null default true,
    published_at timestamptz not null default now()
  )`;
  const [c] = await queryStrict`select count(*)::int as n from posts`;
  if (c.n === 0) {
    for (const s of SEEDS) {
      await queryStrict`insert into posts (slug, title, excerpt, body, published_at) values (${s.slug}, ${s.title}, ${s.excerpt}, ${s.body}, ${s.date}) on conflict (slug) do nothing`;
    }
  }
  ready = true;
}

export const slugify = (t) =>
  String(t || '').toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 80);
