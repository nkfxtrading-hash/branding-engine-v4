import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TimeEntry } from '../types/branding';
import { getTimeEntries, createTimeEntry, updateTimeEntry, deleteTimeEntry, getSettings, uid, now } from '../services/storage';
import { Play, Square, Trash2, Clock, Plus } from 'lucide-react';
import { FormGroup } from '../components/ui/FormGroup';

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function minutesSince(isoStart: string): number {
  return Math.floor((Date.now() - new Date(isoStart).getTime()) / 60000);
}

export const TimeTracker: React.FC = () => {
  const settings = getSettings();
  const [entries, setEntries] = useState<TimeEntry[]>(getTimeEntries());
  const [running, setRunning] = useState<TimeEntry | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [form, setForm] = useState({ project: settings.projects[0] || '', description: '' });
  const [filterProject, setFilterProject] = useState('all');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Derived: seconds elapsed (so the display is live/accurate)
  const [elapsedSec, setElapsedSec] = useState(0);

  const refresh = () => {
    const all = getTimeEntries();
    setEntries(all);
    const active = all.find(e => !e.endTime);
    if (active) {
      setRunning(active);
      setElapsedSec(Math.floor((Date.now() - new Date(active.startTime).getTime()) / 1000));
    } else {
      setRunning(null);
      setElapsedSec(0);
    }
  };

  // Tick every second — but only when a timer is active
  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - new Date(running.startTime).getTime()) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const startTimer = () => {
    if (!form.project) return;
    const entry = createTimeEntry({ project: form.project, description: form.description, startTime: new Date().toISOString(), assignee: '' });
    setRunning(entry);
    setElapsed(0);
    refresh();
  };

  const stopTimer = () => {
    if (!running) return;
    const endTime = new Date().toISOString();
    const dur = Math.round(elapsedSec / 60);
    updateTimeEntry({ ...running, endTime, durationMinutes: Math.max(dur, 1) });
    setRunning(null);
    setElapsedSec(0);
    refresh();
  };

  const remove = (id: string) => { deleteTimeEntry(id); refresh(); };

  const completed = entries.filter(e => e.endTime);
  const displayed = filterProject === 'all' ? completed : completed.filter(e => e.project === filterProject);

  const totalMinutes = displayed.reduce((s, e) => s + (e.durationMinutes || 0), 0);

  const byProject = settings.projects.map(p => ({
    project: p,
    minutes: completed.filter(e => e.project === p).reduce((s, e) => s + (e.durationMinutes || 0), 0),
  })).filter(p => p.minutes > 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Arbeitszeiterfassung</p>
          <h1 className="heading-lg">Zeit <span className="text-gradient">Tracker</span></h1>
        </div>
      </div>

      <div className="page-content">
        {/* Active Timer */}
        <motion.div
          className="glass-panel"
          style={{ padding: '2rem', marginBottom: '1.5rem', borderColor: running ? 'rgba(111,78,124,0.4)' : 'var(--glass-border)', background: running ? 'rgba(111,78,124,0.07)' : undefined }}
          animate={{ borderColor: running ? 'rgba(111,78,124,0.4)' : 'rgba(179,168,201,0.1)' }}
        >
          <div className="timer-controls" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ textAlign: 'center', minWidth: 120 }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', color: running ? 'var(--lilac-100)' : 'var(--text-secondary)' }}>
                {Math.floor(elapsedSec / 3600).toString().padStart(2, '0')}:{Math.floor((elapsedSec % 3600) / 60).toString().padStart(2, '0')}:{(elapsedSec % 60).toString().padStart(2, '0')}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Std : Min : Sek</div>
            </div>

            <div style={{ flex: 1, display: 'flex', gap: '1rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Projekt</label>
                <select className="form-select" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })} disabled={!!running}>
                  {settings.projects.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flex: 2 }}>
                <label className="form-label">Beschreibung</label>
                <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Was machst du gerade?" disabled={!!running} />
              </div>
            </div>

            {running ? (
              <motion.button
                className="btn-primary"
                style={{ padding: '1rem 1.5rem', background: 'linear-gradient(135deg, #ff4d4d, #c0392b)', boxShadow: '0 4px 20px rgba(255,77,77,0.3)', whiteSpace: 'nowrap' }}
                onClick={stopTimer}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Square size={18} /> Stopp
              </motion.button>
            ) : (
              <button className="btn-primary" style={{ padding: '1rem 1.5rem', whiteSpace: 'nowrap' }} onClick={startTimer} disabled={!form.project}>
                <Play size={18} /> Starten
              </button>
            )}
          </div>
          {running && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--lilac-300)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>●</motion.span>
              Aufzeichnung läuft — {running.project} {running.description ? `· ${running.description}` : ''}
            </div>
          )}
        </motion.div>

        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 'var(--gap-md)' }}>
          {/* History */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>Zeiteinträge</div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <select className="form-select" style={{ width: 'auto', padding: '0.35rem 2rem 0.35rem 0.75rem', fontSize: '0.8rem', height: 'auto' }} value={filterProject} onChange={e => setFilterProject(e.target.value)}>
                  <option value="all">Alle Projekte</option>
                  {settings.projects.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Gesamt: <strong style={{ color: 'var(--text-primary)' }}>{formatDuration(totalMinutes)}</strong></span>
              </div>
            </div>

            <div className="glass-panel" style={{ overflow: 'hidden' }}>
              <table className="clients-table">
                <thead>
                  <tr>
                    <th>Datum</th>
                    <th>Projekt</th>
                    <th>Beschreibung</th>
                    <th>Dauer</th>
                    <th style={{ width: 50 }}></th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {displayed.map(entry => (
                      <motion.tr key={entry.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {new Date(entry.startTime).toLocaleDateString('de-DE', { day: '2-digit', month: 'short' })}
                        </td>
                        <td>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: 4, background: 'rgba(111,78,124,0.15)', color: 'var(--lilac-300)' }}>
                            {entry.project}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 200 }}>
                          {entry.description || '–'}
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                          <Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle', color: 'var(--text-muted)' }} />
                          {formatDuration(entry.durationMinutes || 0)}
                        </td>
                        <td>
                          <button className="btn-ghost" style={{ padding: '0.25rem', color: '#ff6b6b' }} onClick={() => remove(entry.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              {displayed.length === 0 && (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  Noch keine Zeiteinträge. Starte einen Timer!
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 'var(--p-panel)', alignSelf: 'flex-start' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>Zeit pro Projekt</div>
            {byProject.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1rem' }}>Noch keine Daten</div>
            ) : byProject.sort((a, b) => b.minutes - a.minutes).map((p, i) => {
              const maxMin = byProject[0].minutes;
              const pct = (p.minutes / maxMin) * 100;
              return (
                <div key={p.project} style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>{p.project}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', flexShrink: 0 }}>{formatDuration(p.minutes)}</span>
                  </div>
                  <div style={{ height: 5, borderRadius: 99, background: 'rgba(179,168,201,0.1)', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.1 }}
                      style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(90deg, var(--lilac-500), var(--lilac-300))' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
