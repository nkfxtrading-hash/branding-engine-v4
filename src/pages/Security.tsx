import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldCheck, ShieldAlert, Cpu, Globe, Server, Activity, Lock, Key, AlertTriangle, CheckCircle2 } from 'lucide-react';

const SERVERS = [
  { name: 'MT-Main-Cluster', ip: '185.233.12.1', status: 'online', load: 12, region: 'Frankfurt' },
  { name: 'Client-Shop-A1', ip: '45.12.8.232', status: 'online', load: 34, region: 'Amsterdam' },
  { name: 'Branding-Tool-App', ip: '127.0.0.1', status: 'maintenance', load: 0, region: 'Local' },
  { name: 'DB-Postgre-Main', ip: '88.1.55.12', status: 'online', load: 8, region: 'Frankfurt' },
  { name: 'Athletes-Media-CDN', ip: '212.44.33.1', status: 'online', load: 67, region: 'Global' },
];

const SECURITY_LOGS = [
  { time: 'vor 2 Min', event: 'SSL Zertifikat verlängert: medientrupp.de', type: 'success' },
  { time: 'vor 45 Min', event: 'Blockierter Brute-Force Versuch (IP: 92.112.x.x)', type: 'warning' },
  { time: 'vor 3 Std', event: 'Automatisches Backup abgeschlossen (CDN)', type: 'success' },
  { time: 'Gestern', event: 'Neuer Admin-Login erkannt: Chris (Location: Berlin)', type: 'info' },
];

export const Security: React.FC = () => {
  const [cpuLoad, setCpuLoad] = useState(42);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    const itv = setInterval(() => {
      setCpuLoad(prev => {
        const delta = Math.floor(Math.random() * 6) - 3;
        const next = prev + delta;
        return Math.min(Math.max(next, 10), 95);
      });
    }, 4000);
    return () => clearInterval(itv);
  }, []);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Infrastruktur & Security</p>
          <h1 className="heading-lg">Server & <span className="text-gradient">Core Tech</span></h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" style={{ color: '#FF9B8A' }}>EMERGENCY STOP</button>
          <button className="btn-primary" onClick={() => { setScanning(true); setTimeout(() => setScanning(false), 3000); }}>
            <Shield size={16} /> Scan starten
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 350px', gap: 'var(--gap-md)', marginBottom: 'var(--gap-md)' }}>
          {/* Server Monitor */}
          <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--gap-md)' }}>
              <h3 className="heading-md" style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Server size={18} color="var(--lilac-300)" /> Aktive Instanzen
              </h3>
              <div style={{ fontSize: '0.72rem', color: '#7BCB8B', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#7BCB8B', boxShadow: '0 0 8px #7BCB8B' }} />
                Alle Systeme operativ
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {SERVERS.map(s => (
                <div key={s.name} className="glass-panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1.25rem', background: 'rgba(18,16,27,0.3)' }}>
                  <div style={{ color: s.status === 'online' ? '#7BCB8B' : '#FFD580' }}>
                    <Activity size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>{s.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.ip} · {s.region}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800 }}>{s.load}%</div>
                    <div style={{ width: 60, height: 4, background: 'rgba(179,168,201,0.1)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${s.load}%`, height: '100%', background: s.load > 60 ? '#FF9B8A' : 'var(--lilac-500)' }} />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 800, color: s.status === 'online' ? '#7BCB8B' : '#FFD580', minWidth: 80, textAlign: 'right' }}>
                    {s.status}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Real-time Load */}
            <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
              <h3 className="heading-md" style={{ fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Cpu size={16} /> Cluster Load
              </h3>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.05em', color: cpuLoad > 80 ? '#FF9B8A' : 'var(--text-primary)' }}>
                {cpuLoad}%
              </div>
              <div style={{ height: 6, borderRadius: 3, background: 'rgba(179,168,201,0.1)', margin: '1rem 0', overflow: 'hidden' }}>
                <motion.div 
                  animate={{ width: `${cpuLoad}%` }} 
                  style={{ height: '100%', background: 'linear-gradient(90deg, var(--lilac-500), var(--lilac-300))' }} 
                />
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                CPU Auslastung über alle verbundenen Worker Nodes.
              </p>
            </div>

            {/* Shield Status */}
            <div className="glass-panel" style={{ padding: '1.5rem', background: scanning ? 'rgba(111,78,124,0.1)' : 'rgba(123,203,139,0.05)', border: `1px solid ${scanning ? 'var(--lilac-500)' : 'rgba(123,203,139,0.2)'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {scanning ? <Activity className="spinner" size={32} color="var(--lilac-500)" /> : <ShieldCheck size={32} color="#7BCB8B" />}
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{scanning ? 'Systemscan...' : 'Safe Mode'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Firewall & SSL aktiv</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Logs & Tools */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--gap-md)' }}>
          <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
            <h3 className="heading-md" style={{ fontSize: '1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={18} color="var(--lilac-300)" /> Security Log
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {SECURITY_LOGS.map((log, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.85rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(179,168,201,0.05)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', width: 60, flexShrink: 0 }}>{log.time}</div>
                  <div style={{ flex: 1, color: 'var(--text-secondary)' }}>{log.event}</div>
                  {log.type === 'warning' && <AlertTriangle size={14} color="#FFD580" />}
                  {log.type === 'success' && <CheckCircle2 size={14} color="#7BCB8B" />}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
            <h3 className="heading-md" style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>Tools & Funktionen</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                { label: 'SSL Checker', icon: Lock },
                { label: 'Cloud-Backups', icon: Server },
                { label: 'Key Manager', icon: Key },
                { label: 'Malware Scan', icon: ShieldAlert }
              ].map(t => (
                <button key={t.label} className="btn-secondary" style={{ padding: '1rem', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <t.icon size={18} color="var(--lilac-300)" />
                  <span style={{ fontSize: '0.85rem' }}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
