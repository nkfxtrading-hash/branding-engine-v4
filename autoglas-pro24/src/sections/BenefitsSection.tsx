import type { WebsiteSection } from '../lib/types';

export function BenefitsSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
          <div className="reveal lg:sticky lg:top-8">
            {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
            <h2 className="font-heading text-[clamp(2.2rem,4vw,4rem)] font-bold tracking-[-0.06em] text-slate-950">
              {data.headline}
            </h2>
            {data.subheadline && (
              <p className="mt-6 text-lg leading-8 text-slate-600 lg:text-xl">{data.subheadline}</p>
            )}

            <div className="mt-8 rounded-[2rem] border border-slate-200/80 bg-white/65 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
              <div className="text-sm font-extrabold uppercase tracking-[0.18em] text-slate-500">
                Conversion-Fokus
              </div>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Die neue Struktur holt Besucherinnen und Besucher früher ab: Nutzen zuerst, Einwände direkt beantwortet und Kontaktwege jederzeit sichtbar.
              </p>
            </div>
          </div>

          {(data.items ?? []).length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 stagger-children">
              {(data.items ?? []).map((item) => (
                <div key={item.title} className="feature-card">
                  <div className="icon-tile mb-7">{item.icon}</div>
                  <h3 className="text-xl font-bold tracking-[-0.03em] text-slate-950">{item.title}</h3>
                  <p className="mt-4 text-base leading-7 text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
