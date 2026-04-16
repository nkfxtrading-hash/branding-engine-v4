import type { WebsiteSection } from '../lib/types';

export function FaqSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="section-pad relative overflow-hidden px-6">
      <div className="mx-auto max-w-4xl relative z-10">
        <div className="section-heading reveal text-center">
          {data.eyebrow && <div className="eyebrow mb-5">{data.eyebrow}</div>}
          <h2 className="font-heading text-[clamp(2.2rem,4vw,4rem)] font-bold tracking-[-0.06em] text-slate-950">
            {data.headline}
          </h2>
        </div>

        {(data.items ?? []).length > 0 && (
          <div className="space-y-4 reveal">
            {(data.items ?? []).map((item) => (
              <details key={item.title} className="faq-item group">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-6 md:p-7">
                  <div className="flex items-start gap-4">
                    <span className="icon-tile !h-12 !w-12 !rounded-xl !text-[0.7rem]">
                      {item.icon || 'FAQ'}
                    </span>
                    <h3 className="pr-4 text-left text-lg font-bold tracking-[-0.03em] text-slate-950">
                      {item.title}
                    </h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-xl font-light text-slate-600 transition-transform duration-300 group-open:rotate-45">
                    +
                  </div>
                </summary>
                <div className="px-6 pb-6 pt-0 md:px-7 md:pb-7">
                  <p className="ml-16 text-base leading-7 text-slate-600">{item.description}</p>
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
