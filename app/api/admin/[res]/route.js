import { ensureBlog, slugify as blogSlugify } from '@/lib/blog';
import { ensureProductSeo, ensureSiteContent } from '@/lib/db';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { allFields, getOverrides } from '@/lib/content';

const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
const no = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

async function uniqueSlug(sql, category, name, ignoreId = 0) {
  const base = slugify(name);
  let slug = base, n = 1;
  for (;;) {
    const hit = await sql`select id from products where category = ${category} and slug = ${slug} and id <> ${ignoreId}`;
    if (!hit.length) return slug;
    slug = `${base}-${++n}`;
  }
}

async function _GET(_req, { params }) {
  if (!(await isAdmin())) return no('Unauthorized', 401);
  if (params.res === 'content') {
    const over = await getOverrides();
    return NextResponse.json(allFields().map(([k, g, l, t, d]) => ({ k, g, l, t, d, v: over[k] !== undefined && over[k] !== '' ? over[k] : d })));
  }
  const sql = db();
  if (params.res === 'products') return NextResponse.json(await sql`select * from products order by category, sort, id`);
  if (params.res === 'gallery') return NextResponse.json(await sql`select * from gallery order by id desc`);
  if (params.res === 'inquiries') return NextResponse.json(await sql`select * from inquiries order by id desc limit 300`);
  if (params.res === 'posts') { await ensureBlog(); return NextResponse.json(await sql`select * from posts order by published_at desc, id desc`); }
  if (params.res === 'featured') return NextResponse.json(await sql`select * from featured order by sort, id`);
  if (params.res === 'partners') return NextResponse.json(await sql`select * from partners order by sort, id`);
  if (params.res === 'clients') return NextResponse.json(await sql`select * from clients order by sort, id`);
  return no('Not found', 404);
}

async function _POST(req, { params }) {
  if (!(await isAdmin())) return no('Unauthorized', 401);
  const sql = db(); const b = await req.json();
  if (params.res === 'products') {
    if (!b.name?.trim() || !b.category) return no('Name and category are required');
    const slug = await uniqueSlug(sql, b.category, b.name);
    await ensureProductSeo();
    const x = (k) => String(b[k] || '').trim();
    const r = await sql`insert into products (category, slug, name, spec, description, image_url, sort, seo_title, seo_description, seo_keywords,
      intro, features, specs, uses, faqs, brand, origin, reg_no, sizes, img_alt)
      values (${b.category}, ${slug}, ${b.name.trim()}, ${b.spec || ''}, ${b.description || ''}, ${b.image_url || ''}, ${Number(b.sort) || 0},
      ${x('seo_title')}, ${x('seo_description')}, ${x('seo_keywords')},
      ${x('intro')}, ${x('features')}, ${x('specs')}, ${x('uses')}, ${x('faqs')}, ${x('brand')}, ${x('origin')}, ${x('reg_no')}, ${x('sizes')}, ${x('img_alt')}) returning *`;
    await sql`update products set hidden = ${b.hidden === true}, is_featured = ${b.is_featured === true} where id = ${r[0].id}`;
    await sql`update products set packaging = ${x('packaging')}, sterilization = ${x('sterilization')}, certifications = ${x('certifications')} where id = ${r[0].id}`;
    return NextResponse.json(r[0]);
  }
  if (params.res === 'gallery') {
    if (!b.url) return no('Image is required');
    const r = await sql`insert into gallery (url, category, caption) values (${b.url}, ${b.category || ''}, ${b.caption || ''}) returning *`;
    return NextResponse.json(r[0]);
  }
  if (params.res === 'posts') {
    await ensureBlog();
    const slug = blogSlugify(b.slug || b.title);
    if (!slug || !String(b.title || '').trim()) return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    await sql`insert into posts (slug, title, excerpt, body, image_url, author, published) values (${slug}, ${String(b.title).trim()}, ${String(b.excerpt || '').trim()}, ${String(b.body || '')}, ${String(b.image_url || '')}, ${String(b.author || 'IntraMed Solution')}, ${b.published !== false})`;
    return NextResponse.json({ ok: true });
  }
  if (params.res === 'featured') {
    if (!b.title?.trim()) return no('Title is required');
    const r = await sql`insert into featured (title, tag, description, image_url, sort) values (${b.title.trim()}, ${b.tag || ''}, ${b.description || ''}, ${b.image_url || ''}, ${Number(b.sort) || 0}) returning *`;
    return NextResponse.json(r[0]);
  }
  if (params.res === 'partners') {
    if (!b.name?.trim()) return no('Name is required');
    const r = await sql`insert into partners (name, description, logo_url, sort) values (${b.name.trim()}, ${b.description || ''}, ${b.logo_url || ''}, ${Number(b.sort) || 0}) returning *`;
    return NextResponse.json(r[0]);
  }
  if (params.res === 'clients') {
    if (!b.label?.trim()) return no('Client name is required');
    const r = await sql`insert into clients (label, logo_url, sort) values (${b.label.trim()}, ${b.logo_url || ''}, ${Number(b.sort) || 0}) returning *`;
    return NextResponse.json(r[0]);
  }
  return no('Not found', 404);
}

async function _PUT(req, { params }) {
  if (!(await isAdmin())) return no('Unauthorized', 401);
  const sql = db(); const b = await req.json();
  if (params.res === 'content') {
    await ensureSiteContent();
    const allowed = new Set(allFields().map((f) => f[0]));
    for (const [k, v] of Object.entries(b.values || {})) {
      if (!allowed.has(k)) continue;
      const val = String(v ?? '').slice(0, 3000);
      if (val.trim() === '') await sql`delete from site_content where key = ${k}`;
      else {
        const upd = await sql`update site_content set value = ${val} where key = ${k} returning key`;
        if (!upd.length) await sql`insert into site_content (key, value) values (${k}, ${val})`;
      }
    }
    return NextResponse.json({ ok: true });
  }
  if (params.res === 'posts' && b.id) {
    await ensureBlog();
    await sql`update posts set title = ${String(b.title || '').trim()}, excerpt = ${String(b.excerpt || '').trim()}, body = ${String(b.body || '')}, image_url = ${String(b.image_url || '')}, author = ${String(b.author || 'IntraMed Solution')}, published = ${b.published !== false} where id = ${Number(b.id)}`;
    return NextResponse.json({ ok: true });
  }
  if (['partners', 'clients', 'featured'].includes(params.res) && b.id) {
    const id = Number(b.id); const url = b.url || '';
    if (params.res === 'featured' && (b.title !== undefined || b.tag !== undefined || b.description !== undefined)) {
      await sql`update featured set title = ${String(b.title ?? '').trim()}, tag = ${String(b.tag ?? '')}, description = ${String(b.description ?? '')} where id = ${id}`;
    }
    if (params.res === 'partners') await sql`update partners set logo_url = ${url} where id = ${id}`;
    else if (params.res === 'clients') await sql`update clients set logo_url = ${url} where id = ${id}`;
    else if (b.url !== undefined) await sql`update featured set image_url = ${url} where id = ${id}`;
    return NextResponse.json({ ok: true });
  }
  if (params.res !== 'products' || !b.id) return no('Not found', 404);
  // Keep the URL stable on edit: renaming a product must NOT change its link, or Google loses the page.
  await ensureProductSeo();
  const [cur] = await sql`select slug, category from products where id = ${Number(b.id)}`;
  const slug = cur && cur.category === b.category ? cur.slug : await uniqueSlug(sql, b.category, b.name, Number(b.id));
  const x = (k) => String(b[k] || '').trim();
  const r = await sql`update products set category = ${b.category}, slug = ${slug}, name = ${b.name.trim()}, spec = ${b.spec || ''},
    description = ${b.description || ''}, image_url = ${b.image_url || ''}, sort = ${Number(b.sort) || 0},
    seo_title = ${x('seo_title')}, seo_description = ${x('seo_description')}, seo_keywords = ${x('seo_keywords')},
    intro = ${x('intro')}, features = ${x('features')}, specs = ${x('specs')}, uses = ${x('uses')}, faqs = ${x('faqs')},
    brand = ${x('brand')}, origin = ${x('origin')}, reg_no = ${x('reg_no')}, sizes = ${x('sizes')}, img_alt = ${x('img_alt')}
    where id = ${Number(b.id)} returning *`;
  await sql`update products set hidden = ${b.hidden === true}, is_featured = ${b.is_featured === true} where id = ${Number(b.id)}`;
  await sql`update products set packaging = ${x('packaging')}, sterilization = ${x('sterilization')}, certifications = ${x('certifications')} where id = ${Number(b.id)}`;
  return NextResponse.json(r[0] || {});
}

async function _PATCH(req, { params }) {
  if (!(await isAdmin())) return no('Unauthorized', 401);
  const b = await req.json();
  if (params.res !== 'inquiries') return no('Not found', 404);
  await db()`update inquiries set status = ${b.status} where id = ${Number(b.id)}`;
  return NextResponse.json({ ok: true });
}

async function _DELETE(req, { params }) {
  if (!(await isAdmin())) return no('Unauthorized', 401);
  const sql = db(); const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return no('Missing id');
  if (params.res === 'products') await sql`delete from products where id = ${id}`;
  else if (params.res === 'gallery') await sql`delete from gallery where id = ${id}`;
  else if (params.res === 'inquiries') await sql`delete from inquiries where id = ${id}`;
  else if (params.res === 'featured') await sql`delete from featured where id = ${id}`;
  else if (params.res === 'posts') { await ensureBlog(); await sql`delete from posts where id = ${id}`; }
  else if (params.res === 'partners') await sql`delete from partners where id = ${id}`;
  else if (params.res === 'clients') await sql`delete from clients where id = ${id}`;
  else return no('Not found', 404);
  return NextResponse.json({ ok: true });
}

const safe = (fn) => async (req, ctx) => {
  try { return await fn(req, ctx); }
  catch (e) { console.error(e); return no('Server error. Please try again.', 500); }
};
export const GET = safe(_GET);
export const POST = safe(_POST);
export const PUT = safe(_PUT);
export const PATCH = safe(_PATCH);
export const DELETE = safe(_DELETE);
