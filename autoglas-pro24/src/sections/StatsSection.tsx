import type { WebsiteSection } from '../lib/types';

export function StatsSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="mx-auto max-w-7xl panel p-8 md:p-10 lg:p-14 relative z-10">
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(29,78,216,0.18),_transparent_68%)]" />

        <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
          <div className="reveal">
            {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
            <h2 className="font-heading text-[clamp(2.2rem,4vw,4rem)] font-bold tracking-[-0.06em] text-slate-950">
              {data.headline}
            </h2>
            {data.subheadline && (
              <p className="mt-6 text-lg leading-8 text-slate-600">{data.subheadline}</p>
            )}
            {data.body && <p className="mt-6 text-base leading-7 text-slate-600">{data.body}</p>}

            {(data.items ?? []).length > 0 && (
              <div className="mt-8 space-y-3">
                {(data.items ?? []).map((item) => (
                  <div key={item.title} className="inline-flex w-full items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/75 px-4 py-4">
                    <div className="icon-tile !h-12 !w-12 !rounded-xl !text-[0.7rem]">{item.icon}</div>
                    <div>
                      <div className="text-sm font-extrabold uppercase tracking-[0.16em] text-slate-900">
                        {item.title}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 stagger-children">
            {(data.stats ?? []).map((stat) => (
              <div key={stat.label} className="stat-card-large">
                <div className="text-[2.5rem] font-black leading-none tracking-[-0.06em] text-slate-950">
                  {stat.value}
                </div>
                <div className="mt-3 text-sm font-extrabold uppercase tracking-[0.14em] text-slate-500">
                  {stat.label}
                </div>
                {stat.note && <div className="mt-3 text-sm leading-6 text-slate-500">{stat.note}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
