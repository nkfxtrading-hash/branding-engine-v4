import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, LayoutTemplate, Rocket, Shield, Sparkles } from 'lucide-react';
import { useAuthStore, MOCK_USERS, ACCENT_COLORS } from '../store/useAuthStore';

export const Login: React.FC = () => {
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', ACCENT_COLORS.blue.primary);
    document.documentElement.style.setProperty('--accent-glow', ACCENT_COLORS.blue.glow);
    document.documentElement.style.setProperty('--accent-dim', `${ACCENT_COLORS.blue.primary}18`);
    document.documentElement.style.setProperty('--accent-text', '#c7d8ff');
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: '1.1fr 0.9fr',
        background:
          'radial-gradient(circle at 15% 15%, rgba(91,140,255,0.24), transparent 28%), radial-gradient(circle at 90% 85%, rgba(255,255,255,0.08), transparent 22%), linear-gradient(180deg, #0a0e16, #05070b)',
      }}
    >
      <section
        style={{
          padding: 'clamp(1.3rem, 3vw, 2.6rem)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '1.25rem',
        }}
      >
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 18,
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(145deg, rgba(255,255,255,0.18), var(--accent))',
              color: 'white',
              fontWeight: 800,
              marginBottom: '1rem',
              boxShadow: 'var(--shadow-accent)',
            }}
          >
            MT
          </div>
          <div className="label-sm" style={{ marginBottom: '0.7rem' }}>Medientrupp Agency OS</div>
          <h1 className="heading-xl" style={{ maxWidth: 700, marginBottom: '0.9rem' }}>
            Das interne <span className="text-gradient">Operating System</span> für Branding, Delivery und Launch.
          </h1>
          <p style={{ maxWidth: 680, color: 'var(--text-2)', fontSize: '1rem', lineHeight: 1.8 }}>
            Wähle dein Profil und arbeite direkt in einem System, das sich wie eine produktive Schaltzentrale anfühlt:
            ruhig, hochwertig und schnell genug für echten Agenturalltag.
          </p>
        </motion.div>

        <motion.div
          className="glass-panel"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.5 }}
          style={{ padding: '1.2rem', maxWidth: 760 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.8rem' }}>
            {[
              {
                icon: Sparkles,
                title: 'Creation-first',
                body: 'Vom Briefing bis zum Deliverable ohne Medienbruch.',
              },
              {
                icon: LayoutTemplate,
                title: 'Builder-ready',
                body: 'Branding, Komponenten und Website greifen ineinander.',
              },
              {
                icon: Shield,
                title: 'Ops-friendly',
                body: 'Klare Zustände, besserer Fokus, weniger Kontextverlust.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  style={{
                    padding: '1rem',
                    borderRadius: 20,
                    background: 'rgba(255,255,255,0.035)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 14,
                      display: 'grid',
                      placeItems: 'center',
                      background: 'var(--accent-dim)',
                      color: 'var(--accent)',
                      marginBottom: '0.8rem',
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <div style={{ fontWeight: 800, marginBottom: 6 }}>{item.title}</div>
                  <div style={{ color: 'var(--text-3)', fontSize: '0.82rem', lineHeight: 1.6 }}>{item.body}</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      <section
        style={{
          padding: 'clamp(1.3rem, 3vw, 2.6rem)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div className="glass-panel" style={{ width: '100%', padding: '1.2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div>
              <div className="label-sm" style={{ marginBottom: '0.45rem' }}>Choose Session</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Team Profiles</div>
            </div>
            <span className="badge badge-accent"><Bot size={10} /> instant access</span>
          </div>

          <div style={{ display: 'grid', gap: '0.8rem' }}>
            {MOCK_USERS.map((user, index) => {
              const accent = ACCENT_COLORS[user.preferences.accentColor];

              return (
                <motion.button
                  key={user.id}
                  onClick={() => login(user)}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06, duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.9rem',
                    padding: '1rem',
                    textAlign: 'left',
                    borderRadius: 22,
                    border: '1px solid rgba(255,255,255,0.07)',
                    background: 'rgba(255,255,255,0.035)',
                    color: 'var(--text-1)',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    style={{ width: 54, height: 54, borderRadius: 18, border: `1px solid ${accent.primary}55`, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: 4, flexWrap: 'wrap' }}>
                      <div style={{ fontWeight: 800 }}>{user.preferences.displayName || user.name}</div>
                      <span className="badge badge-muted">{user.role}</span>
                    </div>
                    <div style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>{user.email}</div>
                  </div>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 14,
                      display: 'grid',
                      placeItems: 'center',
                      background: `${accent.primary}16`,
                      color: accent.primary,
                      flexShrink: 0,
                    }}
                  >
                    <ArrowRight size={15} />
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div
            style={{
              marginTop: '1rem',
              padding: '0.9rem 1rem',
              borderRadius: 20,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 14,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--accent-dim)',
                color: 'var(--accent)',
                flexShrink: 0,
              }}
            >
              <Rocket size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 800, marginBottom: 4 }}>Erstes Mal im OS?</div>
              <div style={{ color: 'var(--text-3)', fontSize: '0.8rem', lineHeight: 1.65 }}>
                Nach dem Login startet automatisch das neue Onboarding mit den Kernflows für Creation, Branding,
                Dashboard und Integrationen.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
