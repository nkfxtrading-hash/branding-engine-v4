import type { WebsiteSection } from '../lib/types';

export function ProcessStepsSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="mx-auto max-w-7xl">
        <div className="panel relative overflow-hidden px-6 py-14 md:px-10 md:py-16 lg:px-14">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,_rgba(255,122,0,0.12),_transparent_65%)]" />

          <div className="section-heading reveal relative z-10">
            {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
            <h2 className="font-heading text-[clamp(2.2rem,4vw,4rem)] font-bold tracking-[-0.06em] text-slate-950">
              {data.headline}
            </h2>
            {data.subheadline && (
              <p className="mt-6 text-lg leading-8 text-slate-600 lg:text-xl">{data.subheadline}</p>
            )}
          </div>

          {(data.items ?? []).length > 0 && (
            <div className="relative mt-12">
              <div className="hidden lg:block absolute left-[10%] right-[10%] top-8 h-px bg-[linear-gradient(90deg,transparent,rgba(148,163,184,0.45),transparent)]" />

              <div className="grid gap-6 lg:grid-cols-3 stagger-children relative z-10">
                {(data.items ?? []).map((item) => (
                  <div key={item.title} className="process-card">
                    <div className="icon-tile mb-6">{item.icon}</div>
                    <h3 className="text-2xl font-bold tracking-[-0.04em] text-slate-950">{item.title}</h3>
                    <p className="mt-4 text-base leading-7 text-slate-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
