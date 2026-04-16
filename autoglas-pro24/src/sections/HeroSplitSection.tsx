import type { WebsiteSection } from '../lib/types';
import { brand } from '../lib/brand';

const navItems = [
  { href: '#leistungen', label: 'Leistungen' },
  { href: '#ablauf', label: 'Ablauf' },
  { href: '#faq', label: 'FAQ' },
  { href: '#kontakt', label: 'Kontakt' },
];

export function HeroSplitSection({ data }: { data: WebsiteSection }) {
  return (
    <section id={data.id} className="relative overflow-hidden px-6 pb-14 pt-6 lg:pb-20 lg:pt-8">
      <div className="hero-grid absolute inset-0 z-0 opacity-50" />
      <div className="absolute inset-x-0 top-0 z-0 h-[42rem] bg-[radial-gradient(circle_at_top_left,_rgba(29,78,216,0.18),_transparent_38%),radial-gradient(circle_at_82%_18%,_rgba(255,122,0,0.18),_transparent_24%),linear-gradient(180deg,_rgba(255,255,255,0.72),_rgba(244,247,251,0.96)_55%,_rgba(244,247,251,1)_100%)]" />

      <div className="mx-auto max-w-7xl relative z-10">
        <header className="panel top-nav reveal">
          <a href="#start" className="flex items-center gap-3 text-[0.95rem] font-bold text-slate-950">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-[0.78rem] font-black uppercase tracking-[0.24em] text-white">
              AP
            </span>
            <span>
              <span className="block font-heading text-lg tracking-[-0.04em]">{brand.name}</span>
              <span className="block text-xs font-semibold text-slate-500">Steinschlag, Scheibentausch, ADAS</span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 lg:flex">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="transition-colors hover:text-slate-950">
                {item.label}
              </a>
            ))}
          </nav>

          <a href="#kontakt" className="btn-secondary hidden sm:inline-flex">
            Termin anfragen
          </a>
        </header>

        <div className="grid items-center gap-14 pb-4 pt-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:pt-20">
          <div className="reveal">
            {data.eyebrow && <div className="eyebrow mb-6">{data.eyebrow}</div>}

            <h1 className="font-heading max-w-3xl text-[clamp(3rem,6vw,5.8rem)] font-bold leading-[0.95] tracking-[-0.07em] text-slate-950">
              {data.headline}
            </h1>

            {data.subheadline && (
              <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600 lg:text-xl">
                {data.subheadline}
              </p>
            )}

            <div className="mt-10 flex flex-wrap gap-4">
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

            {(data.items ?? []).length > 0 && (
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {(data.items ?? []).map((item, index) => (
                  <div
                    key={item.title}
                    className="micro-card reveal"
                    style={{ transitionDelay: `${0.08 * (index + 1)}s` }}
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
            )}
          </div>

          <div className="reveal relative" style={{ transitionDelay: '0.2s' }}>
            <div className="hero-device panel overflow-hidden p-3">
              <div className="relative overflow-hidden rounded-[2rem] bg-slate-950">
                {data.image ? (
                  <img
                    src={data.image}
                    alt="Steinschlagreparatur bei Autoglas Pro24 in Oberhausen"
                    className="h-full min-h-[25rem] w-full object-cover"
                  />
                ) : (
                  <div className="flex min-h-[25rem] items-center justify-center bg-slate-200">
                    <span className="font-heading text-7xl font-black text-slate-400">{brand.name.charAt(0)}</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.04),rgba(15,23,42,0.58))]" />

                <div className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-900 shadow-lg shadow-slate-900/10">
                  Reparatur geht vor Austausch
                </div>

                <div className="absolute bottom-5 left-5 right-5 grid gap-4 sm:grid-cols-2">
                  <div className="hero-bubble">
                    <span className="hero-bubble-label">Teilkasko</span>
                    <strong>Oft kostenneutral</strong>
                    <p>Schadensprüfung und Abwicklung werden direkt mitgedacht.</p>
                  </div>
                  <div className="hero-bubble">
                    <span className="hero-bubble-label">Standort</span>
                    <strong>Heinestr. 53</strong>
                    <p>Direkt in Oberhausen, schnell erreichbar und lokal verankert.</p>
                  </div>
                </div>
              </div>
            </div>

            {(data.stats ?? []).length > 0 && (
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {(data.stats ?? []).map((stat, index) => (
                  <div key={stat.label} className="stat-card reveal" style={{ transitionDelay: `${0.1 * (index + 1)}s` }}>
                    <div className="text-2xl font-black tracking-[-0.05em] text-slate-950">{stat.value}</div>
                    <div className="mt-2 text-sm leading-6 text-slate-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
