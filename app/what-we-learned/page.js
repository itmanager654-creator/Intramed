import Link from 'next/link';
import { buildMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = buildMeta({
  title: 'What We Learned: Storing Medical Devices in Pakistan\'s Heat | IntraMed Solution',
  description: 'Real lessons on biomedical equipment: why heat damages sterile packs and latex, what hospitals should check on arrival, and how IntraMed Solution stores and delivers disposables.',
  path: '/what-we-learned/',
});

const Card = ({ title, children }) => (
  <div className="card p-6">
    <h2 className="text-xl font-bold">{title}</h2>
    <div className="mt-3 space-y-3 text-muted">{children}</div>
  </div>
);

export default function WhatWeLearned() {
  return (
    <section className="section">
      <div className="wrap max-w-4xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">What we learned</p>
        <h1 className="text-3xl font-extrabold md:text-5xl">Medical devices are not ordinary stock</h1>
        <p className="mt-4 text-lg text-muted">
          A sterile device is only as good as the conditions it was kept in. This page shares what we have learned about storing and
          delivering biomedical disposables in Pakistan, where summer heat can reach levels that many packs and plastics were never meant for.
        </p>

        <div className="mt-10 grid gap-6">
          <Card title="Biomedical equipment depends on storage, not only on manufacturing">
            <p>
              A device is sterile, single-use and sensitive. Its performance depends on how it is transported, stored and handled after it leaves the
              factory. A perfect product can be compromised in a hot warehouse, a closed vehicle or a shelf next to a window.
            </p>
          </Card>

          <Card title="Heat is the silent enemy">
            <p>
              High temperatures can soften plastic components, weaken the seal of a sterile pack and speed up the ageing of materials. Some damage
              is not visible at first. A product can look normal and still have a shorter useful life than its printed expiry date suggests.
            </p>
            <p>
              This is why the storage temperature printed on the box matters. Always follow it, and do not leave stock in direct sunlight or in a
              vehicle during the day.
            </p>
          </Card>

          <Card title="Latex and other sensitive products">
            <p>
              Natural rubber latex, including some gloves and tubing, degrades with heat, light, humidity and time. Latex can lose strength and
              become brittle, which affects both safety and performance. Many hospitals now also prefer latex-free products because of allergy risk,
              so check the label for the material before you order.
            </p>
          </Card>

          <Card title="What we changed in how we store and deliver">
            <ul className="list-disc space-y-2 pl-5">
              <li>Store stock in a cool, dry area, away from direct sunlight, and check the storage label of every product.</li>
              <li>Inspect packaging on arrival. Damaged, swollen, discoloured or unsealed packs are set aside and never shipped.</li>
              <li>Use first-expiry, first-out, so older batches leave the warehouse before newer ones.</li>
              <li>Record batch numbers for every item, so any issue can be traced quickly.</li>
              <li>In hot months, keep the time between dispatch and delivery as short as possible, and protect orders from direct heat in transit.</li>
              <li>Ask suppliers for storage and transport conditions in writing, and share them with the customer on request.</li>
            </ul>
          </Card>

          <Card title="What hospitals should check when a delivery arrives">
            <ul className="list-disc space-y-2 pl-5">
              <li>The sterile pack is sealed, undamaged and not swollen or wet.</li>
              <li>The expiry date and batch number are printed and readable.</li>
              <li>The product has not been exposed to heat, such as a box that felt very hot or softened on arrival.</li>
              <li>Latex items: check the label for the material if the patient or staff has an allergy.</li>
            </ul>
          </Card>
        </div>

        <div className="mt-12 rounded-2xl border border-line bg-surface p-6">
          <p className="font-semibold">Questions about storage or a specific product?</p>
          <p className="mt-1 text-sm text-muted">Ask us before you order. WhatsApp {SITE.phone} or send an inquiry.</p>
          <Link href="/contact/" className="btn btn-primary mt-4 inline-flex">Send inquiry</Link>
        </div>
      </div>
    </section>
  );
}
