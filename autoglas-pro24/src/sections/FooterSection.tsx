import { brand } from '../lib/brand';
import type { WebsiteSection } from '../lib/types';

export function FooterSection({ data }: { data: WebsiteSection }) {
  const items = data.items ?? [];
  const quickLinks = items.slice(0, 4);
  const legalLinks = items.slice(4);

  return (
    <footer id={data.id} className="px-6 pb-8 pt-4">
      <div className="mx-auto max-w-7xl rounded-[2rem] bg-slate-950 px-8 py-10 text-white shadow-[0_30px_120px_rgba(15,23,42,0.28)] md:px-10 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.12fr_0.58fr_0.7fr]">
          <div>
            <div className="text-sm font-extrabold uppercase tracking-[0.18em] text-slate-400">
              {brand.location}
            </div>
            <h2 className="font-heading mt-4 text-4xl font-bold tracking-[-0.06em] text-white">
              {data.headline}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
              {data.subheadline ?? brand.description}
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a href={brand.contact.phoneHref} className="footer-contact-chip">
                {brand.contact.phoneDisplay}
              </a>
              <a href={brand.contact.emailHref} className="footer-contact-chip">
                {brand.contact.email}
              </a>
              <a href={brand.contact.mobileHref} className="footer-contact-chip">
                {brand.contact.mobileDisplay}
              </a>
              <a href={brand.contact.mapsHref} className="footer-contact-chip">
                {brand.contact.address}
              </a>
            </div>
          </div>

          <div>
            <div className="text-sm font-extrabold uppercase tracking-[0.18em] text-slate-400">
              Navigation
            </div>
            <div className="mt-5 space-y-3">
              {quickLinks.map((item) => (
                <a key={item.title} href={item.description} className="footer-link">
                  {item.title}
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-extrabold uppercase tracking-[0.18em] text-slate-400">
              Rechtliches
            </div>
            <div className="mt-5 space-y-3">
              {legalLinks.map((item) => (
                <a key={item.title} href={item.description} className="footer-link">
                  {item.title}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-400">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} {brand.name}. Landingpage für Autoglas in Oberhausen mit Fokus auf Conversion, lokale Relevanz und klare Kontaktführung.
            </p>
            <a href={brand.contact.website} className="text-slate-300 transition-colors hover:text-white">
              {brand.contact.website}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
