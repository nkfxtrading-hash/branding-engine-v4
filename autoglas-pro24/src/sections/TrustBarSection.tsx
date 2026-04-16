import type { WebsiteSection } from '../lib/types';

export function TrustBarSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="relative z-10 px-6 pb-8">
      <div className="mx-auto max-w-7xl">
        <div className="panel p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {(data.items ?? []).map((item, index) => (
              <div
                key={item.title}
                className="micro-card reveal min-h-[8.75rem]"
                style={{ transitionDelay: `${index * 0.08}s` }}
              >
                <div className="icon-tile">{item.icon}</div>
                <div>
                  <div className="text-sm font-extrabold uppercase tracking-[0.16em] text-slate-900">
                    {item.title}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
