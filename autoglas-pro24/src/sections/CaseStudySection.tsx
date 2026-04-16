import type { WebsiteSection } from '../lib/types';

export function CaseStudySection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="mx-auto max-w-7xl">
        <div className="panel overflow-hidden p-8 md:p-10 lg:p-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.92fr] lg:items-center">
            <div className="reveal">
              {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
              <h2 className="font-heading text-[clamp(2.2rem,4vw,3.8rem)] font-bold tracking-[-0.06em] text-slate-950">
                {data.headline}
              </h2>
              {data.subheadline && (
                <p className="mt-6 text-lg leading-8 text-slate-600 lg:text-xl">{data.subheadline}</p>
              )}
              <div className="mt-8 space-y-6 text-base leading-8 text-slate-600">
                <p>{data.body}</p>
              </div>

              {data.stats && (
                <div className="mt-10 flex flex-wrap gap-5 border-t border-slate-200 pt-8">
                  {data.stats.map((stat) => (
                    <div key={stat.label} className="rounded-2xl bg-slate-950 px-5 py-4 text-white shadow-lg shadow-slate-950/10">
                      <div className="text-2xl font-black tracking-[-0.05em]">{stat.value}</div>
                      <div className="mt-2 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-300">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="reveal relative">
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white px-6 py-7 shadow-[0_28px_90px_rgba(15,23,42,0.08)]">
                <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,_rgba(29,78,216,0.18),_transparent_65%)]" />
                <div className="relative">
                  <div className="text-sm font-extrabold uppercase tracking-[0.18em] text-slate-500">
                    Entscheidend für die Conversion
                  </div>
                  <h3 className="font-heading mt-4 text-3xl font-bold tracking-[-0.05em] text-slate-950">
                    Nutzen, Klarheit und Kontaktwege sind jetzt direkt sichtbar.
                  </h3>
                  <div className="mt-8 space-y-4">
                    {(data.items ?? []).map((item) => (
                      <div key={item.title} className="rounded-[1.4rem] border border-slate-200/80 bg-slate-50/80 p-5">
                        <div className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-slate-500 shadow-sm">
                          {item.icon}
                        </div>
                        <h4 className="mt-4 text-lg font-bold tracking-[-0.03em] text-slate-950">{item.title}</h4>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-4 rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-4 text-sm font-semibold text-slate-600 shadow-[0_24px_60px_rgba(15,23,42,0.12)] backdrop-blur">
                Lokale SEO, klare CTAs und spürbar mehr Vertrauenssignale.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
