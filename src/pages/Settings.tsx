import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Building,
  Check,
  Monitor,
  Palette,
  Rocket,
  Save,
  Search,
  Sliders,
  User,
  Webhook,
} from 'lucide-react';
import { ACCENT_COLORS, AccentColor, useAuthStore } from '../store/useAuthStore';
import { getSettings, saveSettings } from '../services/storage';
import type { Settings as SettingsType } from '../services/storage';
import { supabaseConfigured } from '../services/supabase';

type Tab = 'account' | 'workspace' | 'integrations';
type ToggleKey = 'compactMode' | 'showAvatarInSidebar';

const tabs: Array<{ id: Tab; label: string; icon: React.ElementType }> = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'workspace', label: 'Workspace', icon: Sliders },
  { id: 'integrations', label: 'Integrationen', icon: Webhook },
];

interface SettingsProps {
  onResetOnboarding?: () => void;
}

interface ToggleRowProps {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, desc, checked, onChange }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '0.9rem 0', borderBottom: '1px solid var(--border-1)' }}>
    <div>
      <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>{label}</div>
      {desc && <div style={{ fontSize: '0.76rem', color: 'var(--text-3)', marginTop: 4 }}>{desc}</div>}
    </div>
    <input type="checkbox" className="toggle" checked={checked} onChange={(event) => onChange(event.target.checked)} />
  </div>
);

export const Settings: React.FC<SettingsProps> = ({ onResetOnboarding }) => {
  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [integrationSettings, setIntegrationSettings] = useState<SettingsType>(getSettings);
  const [saved, setSaved] = useState(false);

  const { user, setPreference, setNestedPreference } = useAuthStore();
  const prefs = user?.preferences;

  const saveIntegrations = () => {
    saveSettings(integrationSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const resetOnboarding = () => {
    if (!user) return;
    localStorage.removeItem(`mt_onboarding_done_${user.id}`);
    onResetOnboarding?.();
  };

  const setBooleanPreference = (key: ToggleKey, value: boolean) => {
    setPreference(key, value);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.35rem' }}>System</p>
          <h1 className="heading-lg">Einstellungen</h1>
        </div>
      </div>

      <div className="page-content" style={{ maxWidth: 900 }}>
        <div
          className="glass-panel"
          style={{ padding: '0.35rem', display: 'inline-flex', gap: '0.25rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.65rem 1rem',
                  borderRadius: 999,
                  border: 'none',
                  cursor: 'pointer',
                  background: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-2)',
                  fontWeight: isActive ? 700 : 600,
                }}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            style={{ display: 'grid', gap: '1rem' }}
          >
            {activeTab === 'account' && (
              <>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <img
                      src={user?.avatar}
                      alt={user?.name}
                      style={{ width: 72, height: 72, borderRadius: 24, border: '1px solid var(--border-accent)' }}
                    />
                    <div>
                      <div style={{ fontSize: '1.08rem', fontWeight: 800 }}>{user?.name}</div>
                      <div style={{ color: 'var(--text-3)', fontSize: '0.82rem', marginTop: 4 }}>{user?.email}</div>
                      <div className="badge badge-accent" style={{ marginTop: 8 }}>{user?.role}</div>
                    </div>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Anzeigename</label>
                      <input
                        className="form-input"
                        placeholder={user?.name}
                        value={prefs?.displayName || ''}
                        onChange={(event) => setPreference('displayName', event.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Standard-Startseite</label>
                      <select
                        className="form-select"
                        value={prefs?.defaultPage || 'dashboard'}
                        onChange={(event) => setPreference('defaultPage', event.target.value)}
                      >
                        <option value="dashboard">Dashboard</option>
                        <option value="creation-god">Creation God</option>
                        <option value="messenger">Messenger</option>
                        <option value="team">Tasks Board</option>
                        <option value="crm">CRM</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '1rem' }}>
                    <Palette size={16} color="var(--accent)" />
                    <div style={{ fontWeight: 800 }}>Akzentfarbe</div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {(Object.entries(ACCENT_COLORS) as [AccentColor, (typeof ACCENT_COLORS)[AccentColor]][]).map(([key, value]) => (
                      <button
                        key={key}
                        onClick={() => setPreference('accentColor', key)}
                        title={value.name}
                        style={{
                          width: 46,
                          height: 46,
                          borderRadius: 999,
                          border: prefs?.accentColor === key ? '3px solid white' : '3px solid transparent',
                          background: value.primary,
                          cursor: 'pointer',
                          boxShadow: prefs?.accentColor === key ? `0 0 0 4px ${value.glow}` : 'none',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {prefs?.accentColor === key && <Check size={16} color="white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.8rem' }}>
                    <Rocket size={16} color="var(--accent)" />
                    <div style={{ fontWeight: 800 }}>Onboarding</div>
                  </div>
                  <div style={{ color: 'var(--text-3)', fontSize: '0.82rem', marginBottom: '0.9rem' }}>
                    Starte die neue Einführung nochmal, wenn du das OS neu durchgehen willst.
                  </div>
                  <button className="btn-secondary" onClick={resetOnboarding}>
                    <Rocket size={14} /> Onboarding erneut starten
                  </button>
                </div>
              </>
            )}

            {activeTab === 'workspace' && (
              <>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.7rem' }}>
                    <Monitor size={16} color="var(--accent)" />
                    <div style={{ fontWeight: 800 }}>Darstellung</div>
                  </div>
                  <ToggleRow
                    label="Kompakter Modus"
                    desc="Weniger Padding und mehr Informationsdichte im gesamten OS."
                    checked={Boolean(prefs?.compactMode)}
                    onChange={(value) => setBooleanPreference('compactMode', value)}
                  />
                  <ToggleRow
                    label="Avatar in Sidebar"
                    desc="Profilkarte dauerhaft in der Navigation anzeigen."
                    checked={Boolean(prefs?.showAvatarInSidebar)}
                    onChange={(value) => setBooleanPreference('showAvatarInSidebar', value)}
                  />
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.7rem' }}>Navigationsbereiche</div>
                  <ToggleRow
                    label="Workspace"
                    desc="Messenger, Aufgaben und Kalender sichtbar halten."
                    checked={prefs?.visibleSections.communication !== false}
                    onChange={(value) => setNestedPreference('visibleSections', 'communication', value)}
                  />
                  <ToggleRow
                    label="Übersicht"
                    desc="Dashboard und Übersichtsseiten im Fokus behalten."
                    checked={prefs?.visibleSections.management !== false}
                    onChange={(value) => setNestedPreference('visibleSections', 'management', value)}
                  />
                  <ToggleRow
                    label="Vertrieb"
                    desc="CRM, Angebote und Verträge in der Sidebar anzeigen."
                    checked={prefs?.visibleSections.sales !== false}
                    onChange={(value) => setNestedPreference('visibleSections', 'sales', value)}
                  />
                  <ToggleRow
                    label="Wissen"
                    desc="Prompt Library und Code Vault erreichbar halten."
                    checked={prefs?.visibleSections.resources !== false}
                    onChange={(value) => setNestedPreference('visibleSections', 'resources', value)}
                  />
                </div>

                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ fontWeight: 800, marginBottom: '0.7rem' }}>Dashboard Widgets</div>
                  <ToggleRow
                    label="Offene Aufgaben"
                    checked={prefs?.visibleWidgets.webSprints !== false}
                    onChange={(value) => setNestedPreference('visibleWidgets', 'webSprints', value)}
                  />
                  <ToggleRow
                    label="Leads & Kontakte"
                    checked={prefs?.visibleWidgets.leads !== false}
                    onChange={(value) => setNestedPreference('visibleWidgets', 'leads', value)}
                  />
                  <ToggleRow
                    label="Angebote"
                    checked={prefs?.visibleWidgets.quotes !== false}
                    onChange={(value) => setNestedPreference('visibleWidgets', 'quotes', value)}
                  />
                  <ToggleRow
                    label="Umsatz"
                    checked={prefs?.visibleWidgets.revenue !== false}
                    onChange={(value) => setNestedPreference('visibleWidgets', 'revenue', value)}
                  />
                  <ToggleRow
                    label="Aktivitäten"
                    checked={prefs?.visibleWidgets.liveWebsites !== false}
                    onChange={(value) => setNestedPreference('visibleWidgets', 'liveWebsites', value)}
                  />
                </div>
              </>
            )}

            {activeTab === 'integrations' && (
              <>
                <div className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.35rem' }}>
                        <Bot size={16} color="var(--accent)" />
                        <div style={{ fontWeight: 800 }}>Integrationen & Agent Layer</div>
                      </div>
                      <div style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>
                        API-Keys und Webhooks für Branding, Research, Audit und Mail.
                      </div>
                    </div>

                    <button className="btn-primary" onClick={saveIntegrations}>
                      <Save size={14} /> Speichern
                    </button>
                  </div>

                  {saved && (
                    <div style={{ marginBottom: '1rem' }} className="badge badge-green">
                      <Check size={11} /> gespeichert
                    </div>
                  )}

                  <div style={{ display: 'grid', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label"><Building size={12} style={{ display: 'inline', marginRight: 4 }} /> Agenturname</label>
                      <input
                        className="form-input"
                        value={integrationSettings.agencyName}
                        onChange={(event) => setIntegrationSettings({ ...integrationSettings, agencyName: event.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label"><Webhook size={12} style={{ display: 'inline', marginRight: 4 }} /> Branding Webhook</label>
                      <input
                        className="form-input"
                        placeholder="https://hook.eu1.make.com/..."
                        value={integrationSettings.makeBrandingWebhookUrl}
                        onChange={(event) => setIntegrationSettings({ ...integrationSettings, makeBrandingWebhookUrl: event.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Resend API Key</label>
                      <input
                        className="form-input"
                        type="password"
                        placeholder="re_..."
                        value={integrationSettings.resendApiKey}
                        onChange={(event) => setIntegrationSettings({ ...integrationSettings, resendApiKey: event.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label"><Search size={12} style={{ display: 'inline', marginRight: 4 }} /> Google PageSpeed Key</label>
                      <input
                        className="form-input"
                        placeholder="AIza..."
                        value={integrationSettings.googlePsiKey}
                        onChange={(event) => setIntegrationSettings({ ...integrationSettings, googlePsiKey: event.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Tavily API Key</label>
                      <input
                        className="form-input"
                        type="password"
                        placeholder="tvly-..."
                        value={integrationSettings.tavilyApiKey}
                        onChange={(event) => setIntegrationSettings({ ...integrationSettings, tavilyApiKey: event.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1.1rem 1.25rem' }}>
                  <div style={{ color: 'var(--text-2)', fontSize: '0.82rem', lineHeight: 1.7 }}>
                    <strong style={{ color: 'var(--accent-text)' }}>Supabase Status:</strong>{' '}
                    {supabaseConfigured
                      ? 'Die Umgebungsvariablen sind gesetzt. Gemeinsame Daten und Storage können live synchronisieren.'
                      : 'Es fehlen VITE_SUPABASE_URL oder VITE_SUPABASE_ANON_KEY. Lege beide Variablen in .env.local an.'}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
