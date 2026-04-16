import type { WebsiteSection } from '../lib/types';

export function ServicesSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="absolute inset-x-0 top-24 h-72 bg-[radial-gradient(circle,_rgba(29,78,216,0.12),_transparent_58%)]" />

      <div className="mx-auto max-w-7xl relative z-10">
        <div className="section-heading reveal">
          {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
          <h2 className="font-heading text-[clamp(2.2rem,4vw,4.5rem)] font-bold tracking-[-0.06em] text-slate-950">
            {data.headline}
          </h2>
          {data.subheadline && (
            <p className="mt-6 text-lg leading-8 text-slate-600 lg:text-xl">{data.subheadline}</p>
          )}
        </div>

        {(data.items ?? []).length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4 stagger-children">
            {(data.items ?? []).map((item) => (
              <div key={item.title} className="feature-card group">
                <div className="icon-tile mb-7 transition-transform duration-300 group-hover:-translate-y-1">
                  {item.icon}
                </div>
                <div className="flex flex-1 flex-col">
                  <h3 className="text-xl font-bold tracking-[-0.03em] text-slate-950">{item.title}</h3>
                  <p className="mt-4 text-base leading-7 text-slate-600">{item.description}</p>
                  <div className="mt-8 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                    Passende Lösung statt Standardantwort
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {data.cta && (
          <div className="mt-16 text-center reveal">
            <a href={data.cta.href} className="btn-primary">
              {data.cta.text}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
