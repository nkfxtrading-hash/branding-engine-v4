import { useEffect } from 'react';
import { sections } from './lib/sections';
import { HeroSplitSection } from './sections/HeroSplitSection';
import { TrustBarSection } from './sections/TrustBarSection';
import { ServicesSection } from './sections/ServicesSection';
import { ProcessStepsSection } from './sections/ProcessStepsSection';
import { BenefitsSection } from './sections/BenefitsSection';
import { StatsSection } from './sections/StatsSection';
import { CaseStudySection } from './sections/CaseStudySection';
import { FaqSection } from './sections/FaqSection';
import { CtaSection } from './sections/CtaSection';
import { FooterSection } from './sections/FooterSection';

export default function App() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    document.querySelectorAll('.reveal, .stagger-children').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <main className="site-shell">
      <HeroSplitSection data={sections[0]} />
      <TrustBarSection data={sections[1]} />
      <ServicesSection data={sections[2]} />
      <ProcessStepsSection data={sections[3]} />
      <BenefitsSection data={sections[4]} />
      <StatsSection data={sections[5]} />
      <CaseStudySection data={sections[6]} />
      <FaqSection data={sections[7]} />
      <CtaSection data={sections[8]} />
      <FooterSection data={sections[9]} />
    </main>
  );
}
