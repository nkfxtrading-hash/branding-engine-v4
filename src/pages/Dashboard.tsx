import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  LayoutTemplate,
  MessageSquare,
  Rocket,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { Page, TeamTask, Lead, Quote, ActivityEntry } from '../types/branding';
import {
  getActivity,
  getActivityAsync,
  getLeads,
  getLeadsAsync,
  getQuotes,
  getQuotesAsync,
  getTasks,
  getTasksAsync,
} from '../services/storage';
import { useAuthStore } from '../store/useAuthStore';

interface DashboardProps {
  onNavigate: (p: Page) => void;
}

const ACTIVITY_LABELS: Record<string, string> = {
  task_created: 'Aufgabe erstellt',
  task_updated: 'Aufgabe aktualisiert',
  task_done: 'Aufgabe abgeschlossen',
  lead_created: 'Lead angelegt',
  lead_promoted: 'Lead weiterqualifiziert',
  lead_won: 'Lead gewonnen',
  lead_updated: 'Lead aktualisiert',
  quote_sent: 'Angebot verschickt',
  quote_accepted: 'Angebot angenommen',
  quote_rejected: 'Angebot abgelehnt',
  message_sent: 'Nachricht gesendet',
  file_uploaded: 'Datei hochgeladen',
  snippet_created: 'Snippet gespeichert',
};

const cardIn = {
  hidden: { opacity: 0, y: 18 },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.05, duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

function useCountUp(target: number, duration = 1100): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

const MetricValue: React.FC<{ value: number; prefix?: string }> = ({ value, prefix = '' }) => {
  const animated = useCountUp(value);
  return <span>{prefix}{animated.toLocaleString('de-DE')}</span>;
};

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState<TeamTask[]>(() => getTasks());
  const [leads, setLeads] = useState<Lead[]>(() => getLeads());
  const [quotes, setQuotes] = useState<Quote[]>(() => getQuotes());
  const [activity, setActivity] = useState<ActivityEntry[]>(getActivity());
  const [memo, setMemo] = useState(() => localStorage.getItem('mt_quick_memo') || '');

  useEffect(() => {
    void getTasksAsync().then((items) => items.length && setTasks(items));
    void getLeadsAsync().then((items) => items.length && setLeads(items));
    void getQuotesAsync().then((items) => items.length && setQuotes(items));
    void getActivityAsync(12).then((items) => items.length && setActivity(items));
  }, []);

  useEffect(() => {
    localStorage.setItem('mt_quick_memo', memo);
  }, [memo]);

  const metrics = useMemo(() => {
    const openTasks = tasks.filter((task) => task.status !== 'done').length;
    const inReview = tasks.filter((task) => task.status === 'review').length;
    const activeLeads = leads.filter((lead) => lead.status !== 'archive').length;
    const proposalLeads = leads.filter((lead) => lead.status === 'proposal').length;
    const acceptedRevenue = Math.round(
      quotes
        .filter((quote) => quote.status === 'accepted')
        .reduce(
          (sum, quote) =>
            sum +
            quote.items.reduce((itemSum, item) => itemSum + item.quantity * item.unitPrice, 0) *
              (1 - (quote.discount ?? 0) / 100),
          0,
        ),
    );

    return {
      openTasks,
      inReview,
      activeLeads,
      proposalLeads,
      acceptedRevenue,
      acceptedQuotes: quotes.filter((quote) => quote.status === 'accepted').length,
    };
  }, [tasks, leads, quotes]);

  const topTasks = tasks.slice(0, 4);
  const hotLeads = leads.filter((lead) => lead.status !== 'archive').slice(0, 4);
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12 ? 'Guten Morgen' : currentHour < 18 ? 'Guten Tag' : 'Guten Abend';

  const commandCards = [
    { label: 'Neues Projekt starten', description: 'Branding, Funnel und Website in einem Flow anlegen.', page: 'creation-god' as Page, icon: Sparkles },
    { label: 'Branding Engine öffnen', description: 'PDF importieren oder bestehendes Branding automatisieren.', page: 'branding-engine' as Page, icon: Rocket },
    { label: 'Website Builder', description: 'Sektionen aufbauen, live prüfen und exportieren.', page: 'website-builder' as Page, icon: LayoutTemplate },
    { label: 'CRM fokussieren', description: 'Heiße Leads priorisieren und Follow-ups starten.', page: 'crm' as Page, icon: Users },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div style={{ maxWidth: 760 }}>
          <p className="label-sm" style={{ marginBottom: '0.55rem' }}>
            {greeting} · {user?.role || 'Team'}
          </p>
          <h1 className="heading-xl" style={{ marginBottom: '0.8rem' }}>
            {user?.preferences?.displayName || user?.name || 'Team'} · <span className="text-gradient">Agency OS</span>
          </h1>
          <p style={{ color: 'var(--text-2)', fontSize: '1rem', lineHeight: 1.7, maxWidth: 680 }}>
            Dein Kontrollzentrum für Deals, Deliverables und Automationen. Alles ist darauf ausgerichtet,
            dass das Team schneller baut, sauberer übergibt und weniger Kontext verliert.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={() => onNavigate('settings')}>
            <Target size={14} /> Workspace anpassen
          </button>
          <button className="btn-primary" onClick={() => onNavigate('creation-god')}>
            <Sparkles size={14} /> Neues Projekt
          </button>
        </div>
      </div>

      <div className="page-content">
        <motion.section
          className="glass-panel"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{
            padding: '1.4rem',
            marginBottom: '1.1rem',
            background:
              'linear-gradient(145deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03)), linear-gradient(135deg, rgba(91,140,255,0.18), rgba(11,14,20,0.55) 55%, rgba(255,255,255,0.03))',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <span className="badge badge-blue">Live Command Deck</span>
                <span className="badge badge-muted">{activity.length} letzte Aktivitäten</span>
              </div>
              <div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '0.55rem' }}>
                  Fokus heute: Pipeline glätten, Deliverables fertig machen, nächste Website live bringen.
                </div>
                <div style={{ color: 'var(--text-2)', fontSize: '0.94rem', lineHeight: 1.7 }}>
                  Der schnellste Weg ist gerade: offene Angebote nachfassen, Reviews schließen und den nächsten
                  Kunden sauber in den Builder übergeben. Das Dashboard priorisiert diese Hebel direkt vor dir.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button className="btn-primary" onClick={() => onNavigate('funnel')}>
                  <BriefcaseBusiness size={14} /> Funnel Pipeline
                </button>
                <button className="btn-secondary" onClick={() => onNavigate('deliverables')}>
                  <CheckCircle2 size={14} /> Deliverables
                </button>
                <button className="btn-secondary" onClick={() => onNavigate('messenger')}>
                  <MessageSquare size={14} /> Team Chat
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '0.8rem' }}>
              <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.04)' }}>
                <div className="label-sm" style={{ marginBottom: '0.45rem' }}>Delivery</div>
                <div style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '-0.05em' }}>
                  <MetricValue value={metrics.openTasks} />
                </div>
                <div style={{ color: 'var(--text-2)', fontSize: '0.82rem' }}>offene Aufgaben · {metrics.inReview} im Review</div>
              </div>
              <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.04)' }}>
                <div className="label-sm" style={{ marginBottom: '0.45rem' }}>Sales Pulse</div>
                <div style={{ fontSize: '1.7rem', fontWeight: 800, letterSpacing: '-0.05em' }}>
                  <MetricValue value={metrics.activeLeads} />
                </div>
                <div style={{ color: 'var(--text-2)', fontSize: '0.82rem' }}>{metrics.proposalLeads} Leads in Angebotsphase</div>
              </div>
            </div>
          </div>
        </motion.section>

        <div className="stats-grid" style={{ marginBottom: '1.1rem' }}>
          {[
            {
              label: 'Akzeptierter Umsatz',
              hint: 'abgeschlossene Angebote',
              icon: CircleDollarSign,
              tone: '#9cc3ff',
              body: <MetricValue value={metrics.acceptedRevenue} prefix="€" />,
            },
            {
              label: 'Aktive Leads',
              hint: 'nicht archiviert',
              icon: Users,
              tone: '#8be4b2',
              body: <MetricValue value={metrics.activeLeads} />,
            },
            {
              label: 'Open Delivery',
              hint: 'Tasks außerhalb done',
              icon: ClipboardList,
              tone: '#f4cc74',
              body: <MetricValue value={metrics.openTasks} />,
            },
            {
              label: 'Gewonnene Angebote',
              hint: 'ready für nächsten Upsell',
              icon: Rocket,
              tone: '#ffb4c7',
              body: <MetricValue value={metrics.acceptedQuotes} />,
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.label}
                className="glass-panel stat-card"
                custom={index}
                variants={cardIn}
                initial="hidden"
                animate="show"
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div>
                    <div className="label-sm" style={{ marginBottom: '0.6rem' }}>{item.label}</div>
                    <div className="stat-value" style={{ color: item.tone }}>{item.body}</div>
                    <div className="stat-label" style={{ marginTop: '0.45rem' }}>{item.hint}</div>
                  </div>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: `${item.tone}18`,
                      border: `1px solid ${item.tone}25`,
                    }}
                  >
                    <Icon size={18} color={item.tone} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1rem', marginBottom: '1rem' }}>
          <motion.section className="glass-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div style={{ padding: '1.2rem 1.2rem 0.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800 }}>Nächste beste Aktionen</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>Direkte Shortcuts in die wichtigsten Flows.</div>
              </div>
              <span className="badge badge-accent">High Leverage</span>
            </div>
            <div style={{ padding: '0.4rem 1.2rem 1.2rem', display: 'grid', gap: '0.7rem' }}>
              {commandCards.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => onNavigate(item.page)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      padding: '0.95rem 1rem',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 20,
                      color: 'var(--text-1)',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--accent-dim)',
                        color: 'var(--accent)',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.label}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', lineHeight: 1.55 }}>{item.description}</div>
                    </div>
                    <ArrowRight size={16} color="var(--text-3)" />
                  </button>
                );
              })}
            </div>
          </motion.section>

          <motion.section className="glass-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}>
            <div style={{ padding: '1.2rem 1.2rem 0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800 }}>OS Status</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>Kurzfassung des heutigen Betriebszustands.</div>
              </div>
              <Activity size={16} color="var(--accent)" />
            </div>
            <div style={{ padding: '0 1.2rem 1.2rem', display: 'grid', gap: '0.7rem' }}>
              {[
                { title: 'Builder Readiness', value: topTasks.length > 0 ? 'Aktiv' : 'Leerlauf', note: 'Tasks und Branding-Flows sind verfügbar.' },
                { title: 'Pipeline Heat', value: metrics.proposalLeads > 0 ? `${metrics.proposalLeads} heiß` : 'Ruhig', note: 'Angebotsphase ist der beste Revenue-Hebel.' },
                { title: 'Automation Layer', value: 'Verbunden', note: 'Webhooks, Mail und Research können zentral orchestriert werden.' },
                { title: 'Team Focus', value: hotLeads.length > 0 ? 'Momentum' : 'Aufbau', note: 'Lead- und Delivery-Daten liegen im gleichen OS.' },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: 18,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: 6 }}>
                    <div style={{ fontWeight: 700 }}>{item.title}</div>
                    <span className="badge badge-muted">{item.value}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', lineHeight: 1.6 }}>{item.note}</div>
                </div>
              ))}
            </div>
          </motion.section>
        </div>

        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <motion.section className="glass-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
            <div style={{ padding: '1.2rem', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800 }}>Delivery Radar</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: 4 }}>Die wichtigsten offenen Sprints und Aufgaben.</div>
              </div>
              <button className="btn-ghost" onClick={() => onNavigate('team')}>
                Öffnen <ArrowRight size={12} />
              </button>
            </div>
            <div style={{ display: 'grid' }}>
              {topTasks.length === 0 ? (
                <EmptyPanel
                  icon={<Rocket size={18} />}
                  title="Noch keine Delivery aktiv"
                  body="Starte ein Projekt oder lege die ersten Sprint-Tasks an, damit dein Team hier sofort Fokus bekommt."
                />
              ) : (
                topTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => onNavigate('team')}
                    style={{
                      padding: '1rem 1.2rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid var(--border-1)',
                      color: 'var(--text-1)',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        background:
                          task.status === 'done'
                            ? 'var(--green)'
                            : task.status === 'review'
                              ? 'var(--yellow)'
                              : 'var(--accent)',
                        boxShadow: task.status === 'done' ? 'none' : '0 0 16px rgba(91,140,255,0.34)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{task.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
                        {task.assignee || 'Nicht zugewiesen'} · {task.project || 'Kein Projekt'}
                      </div>
                    </div>
                    <span className={`badge ${task.priority === 'high' ? 'badge-red' : task.priority === 'medium' ? 'badge-yellow' : 'badge-green'}`}>
                      {task.priority}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.section>

          <motion.section className="glass-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
            <div style={{ padding: '1.2rem', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800 }}>Sales Radar</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: 4 }}>Leads mit der höchsten unmittelbaren Relevanz.</div>
              </div>
              <button className="btn-ghost" onClick={() => onNavigate('crm')}>
                CRM <ArrowRight size={12} />
              </button>
            </div>
            <div style={{ display: 'grid' }}>
              {hotLeads.length === 0 ? (
                <EmptyPanel
                  icon={<Users size={18} />}
                  title="Noch keine Leads im System"
                  body="Lege den ersten Lead an oder importiere Kundendaten, um hier dein Sales-Momentum zu sehen."
                />
              ) : (
                hotLeads.map((lead) => (
                  <button
                    key={lead.id}
                    onClick={() => onNavigate('crm')}
                    style={{
                      padding: '1rem 1.2rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid var(--border-1)',
                      color: 'var(--text-1)',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        fontWeight: 800,
                        color: 'var(--accent-text)',
                        flexShrink: 0,
                      }}
                    >
                      {lead.name[0]?.toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{lead.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
                        {lead.company} · {lead.email}
                      </div>
                    </div>
                    <span className={`badge ${lead.status === 'proposal' ? 'badge-yellow' : lead.status === 'client' ? 'badge-green' : 'badge-blue'}`}>
                      {lead.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.section>
        </div>

        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1rem' }}>
          <motion.section className="glass-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>
            <div style={{ padding: '1.2rem', borderBottom: '1px solid var(--border-1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800 }}>Live Activity Feed</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: 4 }}>Was im OS zuletzt passiert ist.</div>
              </div>
              <span className="badge badge-accent"><Bot size={10} /> realtime</span>
            </div>
            <div style={{ display: 'grid' }}>
              {activity.length === 0 ? (
                <EmptyPanel
                  icon={<Activity size={18} />}
                  title="Noch keine Aktivität"
                  body="Sobald Tasks, Leads oder Angebote bearbeitet werden, entsteht hier deine Live-Chronik."
                />
              ) : (
                activity.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      padding: '0.95rem 1.2rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.85rem',
                      borderBottom: '1px solid var(--border-1)',
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 13,
                        background: 'var(--accent-dim)',
                        border: '1px solid var(--border-accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent)',
                        flexShrink: 0,
                      }}
                    >
                      <Activity size={14} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: 4 }}>
                        {ACTIVITY_LABELS[entry.type] || 'Aktivität'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', lineHeight: 1.55 }}>
                        <strong>{entry.actor}</strong> · {entry.subject}
                      </div>
                      {entry.detail && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: 6, lineHeight: 1.5 }}>
                          {entry.detail}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-4)', whiteSpace: 'nowrap' }}>
                      {new Date(entry.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.section>

          <motion.section className="glass-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ padding: '1.2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.95rem' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--accent-dim)',
                  color: 'var(--accent)',
                }}
              >
                <MessageSquare size={17} />
              </div>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 800 }}>Quick Memo</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: 4 }}>
                  Temporärer Notizzettel direkt im Dashboard.
                </div>
              </div>
            </div>

            <textarea
              className="form-textarea"
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              placeholder="Notizen, Rückrufe, Content-Ideen, Kundensignale, QA-Punkte ..."
              style={{ minHeight: 180 }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.8rem', gap: '1rem', flexWrap: 'wrap' }}>
              <span className="badge badge-muted">lokal gespeichert</span>
              <div style={{ color: 'var(--text-4)', fontSize: '0.72rem' }}>{memo.length} Zeichen</div>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
};

const EmptyPanel: React.FC<{ icon: React.ReactNode; title: string; body: string }> = ({ icon, title, body }) => (
  <div style={{ padding: '2rem 1.2rem', display: 'grid', placeItems: 'center', textAlign: 'center', gap: '0.8rem' }}>
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 18,
        display: 'grid',
        placeItems: 'center',
        background: 'rgba(255,255,255,0.05)',
        color: 'var(--accent)',
      }}
    >
      {icon}
    </div>
    <div style={{ fontSize: '0.95rem', fontWeight: 800 }}>{title}</div>
    <div style={{ color: 'var(--text-3)', fontSize: '0.82rem', lineHeight: 1.65, maxWidth: 360 }}>{body}</div>
  </div>
);
