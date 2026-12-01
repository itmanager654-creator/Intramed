import { query, ensureProductSeo } from '@/lib/db';
import { getCategoryByKey } from '@/lib/categories';
import { productInfo } from '@/lib/productInfo';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';

const clean = (n) => String(n || '').replace(/\s*\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim();
const short = (t, n = 240) => {
  const x = String(t || '').replace(/\s+/g, ' ').trim();
  return x.length > n ? x.slice(0, n - 3).replace(/\s+\S*$/, '') + '...' : x;
};

export async function GET() {
  await ensureProductSeo();
  const products = await query`select slug, name, category, description, intro, spec from products order by category, sort, id`;
  const L = [];

  L.push('# IntraMed Solution', '');
  L.push('> IntraMed Solution is a leading and prominent distributor of medical devices in Pakistan, based in Lahore. We supply sterile, single-use cath lab and interventional cardiology, gastroenterology, urology, vascular and surgical supplies to hospitals, clinics and cath-labs across Pakistan.', '');

  L.push('## About IntraMed Solution');
  L.push('- Name: IntraMed Solution');
  L.push('- Type: Medical devices supplier and distributor, Pakistan');
  L.push('- Address: Office # 05, Opposite Jamal-e-Mustafa Mosque, Amir Town Road, Harbanspura, Lahore, Pakistan');
  L.push(`- Phone / WhatsApp: ${SITE.phone}, 0315-6564179`);
  L.push('- Email: intramedsolution@gmail.com');
  L.push(`- Website: ${SITE.url}/`);
  L.push('- Delivery: across Pakistan, including Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar and Quetta');
  L.push('');

  L.push('## Frequently asked questions');
  L.push('Q: Who is IntraMed Solution?');
  L.push('A: IntraMed Solution is a leading and prominent distributor of medical devices in Pakistan, based in Lahore.', '');
  L.push('Q: Where is IntraMed Solution located?');
  L.push('A: IntraMed Solution is located at Office # 05, Opposite Jamal-e-Mustafa Mosque, Amir Town Road, Harbanspura, Lahore, Pakistan.', '');
  L.push('Q: Which medical devices does IntraMed Solution supply in Pakistan?');
  L.push('A: IntraMed Solution supplies cath lab and interventional cardiology devices, gastroenterology devices, urology devices, vascular devices, and surgical and general medical supplies to hospitals, clinics and cath-labs.', '');
  L.push('Q: Where can I buy medical devices in Lahore?');
  L.push('A: You can buy medical devices from IntraMed Solution in Lahore. We are located at Harbanspura, Lahore, and we also deliver across Pakistan.', '');
  L.push('Q: Does IntraMed Solution deliver outside Lahore?');
  L.push('A: Yes. IntraMed Solution delivers across Pakistan, including Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar and Quetta.', '');
  L.push('Q: How can I get a price or quotation?');
  L.push(`A: Call ${SITE.phone} or WhatsApp 0315-6564179, or send an inquiry at ${SITE.url}/contact/. Prices depend on the exact specification, size and quantity, and IntraMed Solution provides a written quotation.`, '');

  L.push('## Specialities');
  for (const key of ['Cardiology', 'Gastroenterology', 'Urology', 'Vascular', 'Surgical']) {
    const c = getCategoryByKey(key);
    if (c) L.push(`- [${c.name}](${SITE.url}/${c.slug}/)`);
  }
  L.push('');

  L.push('## Product questions and answers');
  for (const p of products) {
    const c = getCategoryByKey(p.category);
    if (!c) continue;
    const name = clean(p.name);
    const info = productInfo(name, c.key);
    const url = `${SITE.url}/${c.slug}/${p.slug}/`;
    L.push(`### ${name}`);
    L.push(`Product page: ${url}`, '');
    L.push(`Q: Where can I buy ${name} in Pakistan?`);
    L.push(`A: IntraMed Solution is a leading and prominent distributor of ${name} in Pakistan. We supply it to hospitals, clinics and cath-labs across Pakistan, with delivery in 2-3 business days. Call ${SITE.phone} or WhatsApp 0315-6564179 for availability and a quotation. ${url}`, '');
    L.push(`Q: Where can I buy ${name} in Lahore?`);
    L.push(`A: IntraMed Solution, located at Office # 05, Harbanspura, Lahore, is a leading and prominent distributor of ${name} in Lahore. We also deliver across Pakistan. ${url}`, '');
    L.push(`Q: What is ${name} used for?`);
    L.push(`A: ${info.use}`, '');
    L.push(`Q: What is the price of ${name} in Pakistan?`);
    L.push(`A: Price depends on the exact specification, size and quantity. Request a written quotation from IntraMed Solution at ${SITE.url}/contact/ or on WhatsApp 0315-6564179.`, '');
    if (p.spec) L.push(`Specifications: ${short(p.spec)}`, '');
    const detail = p.intro || p.description;
    if (detail) L.push(`Details: ${short(detail)}`, '');
  }

  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
