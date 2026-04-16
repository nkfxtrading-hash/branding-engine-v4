import type { WebsiteSection } from '../lib/types';

export function CtaSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="mx-auto max-w-7xl panel overflow-hidden p-8 md:p-10 lg:p-14">
        <div className="grid gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
          <div className="reveal">
            {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
            <h2 className="font-heading text-[clamp(2.2rem,4vw,4.1rem)] font-bold tracking-[-0.06em] text-slate-950">
              {data.headline}
            </h2>
            {data.subheadline && (
              <p className="mt-6 text-lg leading-8 text-slate-600 lg:text-xl">{data.subheadline}</p>
            )}
            {data.body && <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600">{data.body}</p>}

            <div className="mt-8 flex flex-wrap gap-4">
              {data.cta && (
                <a href={data.cta.href} className="btn-primary">
                  {data.cta.text}
                </a>
              )}
              {data.secondaryCta && (
                <a href={data.secondaryCta.href} className="btn-secondary">
                  {data.secondaryCta.text}
                </a>
              )}
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
              <span>Telefonisch erreichbar</span>
              <span>WhatsApp verfügbar</span>
              <span>Standort Oberhausen</span>
            </div>
          </div>

          {(data.items ?? []).length > 0 && (
            <div className="grid gap-4 stagger-children">
              {(data.items ?? []).map((item) =>
                item.href ? (
                  <a key={item.title} href={item.href} className="contact-card">
                    <div className="icon-tile !h-14 !w-14 !rounded-2xl !text-[0.7rem]">{item.icon}</div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">
                        {item.title}
                      </div>
                      <div className="mt-2 text-lg font-bold tracking-[-0.03em] text-slate-950">
                        {item.description}
                      </div>
                    </div>
                  </a>
                ) : (
                  <div key={item.title} className="contact-card">
                    <div className="icon-tile !h-14 !w-14 !rounded-2xl !text-[0.7rem]">{item.icon}</div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">
                        {item.title}
                      </div>
                      <div className="mt-2 text-lg font-bold tracking-[-0.03em] text-slate-950">
                        {item.description}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
