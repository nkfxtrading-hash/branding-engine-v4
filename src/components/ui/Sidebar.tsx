import React from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  BriefcaseBusiness,
  Calendar,
  CreditCard,
  FileText,
  Gamepad2,
  GitBranch,
  Kanban,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Palette,
  Settings,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { Page } from '../../types/branding';
import { useAuthStore } from '../../store/useAuthStore';
import { useDeliverableStore } from '../../store/useDeliverableStore';

interface SidebarProps {
  current: Page;
  onNavigate: (p: Page) => void;
  mobileOpen?: boolean;
  onClose?: () => void;
  onOpenAssistant?: () => void;
}

interface NavItem {
  id: Page;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const sections: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Creation',
    items: [
      { id: 'creation-god', label: 'Creation God', icon: Wand2, badge: 'Core' },
      { id: 'branding-engine', label: 'Branding Engine', icon: Palette },
      { id: 'website-generator', label: 'Website Generator', icon: Bot, badge: 'AI' },
      { id: 'website-builder', label: 'Website Builder', icon: Sparkles },
      { id: 'deliverables', label: 'Deliverables', icon: Package },
    ],
  },
  {
    label: 'Pipeline',
    items: [
      { id: 'crm', label: 'CRM & Leads', icon: Users },
      { id: 'funnel', label: 'Funnel Pipeline', icon: GitBranch },
      { id: 'quotes', label: 'Quotes', icon: FileText },
      { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    ],
  },
  {
    label: 'Team',
    items: [
      { id: 'messenger', label: 'Messenger', icon: MessageSquare },
      { id: 'team', label: 'Tasks Board', icon: Kanban },
      { id: 'calendar', label: 'Calendar', icon: Calendar },
      { id: 'games', label: 'Playground', icon: Gamepad2 },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ current, onNavigate, mobileOpen, onClose, onOpenAssistant }) => {
  const { user, logout } = useAuthStore();
  const { deliverables } = useDeliverableStore();

  const handleNavigate = (page: Page) => {
    onNavigate(page);
    onClose?.();
  };

  return (
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div className="sidebar-logo-mark">MT</div>
          <div>
            <div className="sidebar-logo-text">Medientrupp OS</div>
            <div className="sidebar-logo-sub">Studio Control Layer</div>
          </div>
        </div>

        <div
          style={{
            marginTop: '1rem',
            padding: '0.9rem',
            borderRadius: 20,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="label-sm" style={{ marginBottom: '0.45rem', color: 'var(--accent-text)' }}>Today</div>
          <div style={{ fontSize: '0.96rem', fontWeight: 800, marginBottom: 6 }}>Build. Ship. Follow up.</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', lineHeight: 1.6 }}>
            Das OS ist jetzt auf Fokus optimiert: Creation, Delivery und Revenue greifen direkt ineinander.
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map((section) => (
          <div key={section.label} style={{ marginBottom: '0.8rem' }}>
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = current === item.id;
              const badge =
                item.id === 'deliverables' && deliverables.length > 0
                  ? String(deliverables.length)
                  : item.badge;

              return (
                <motion.button
                  key={item.id}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavigate(item.id)}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.985 }}
                  style={{ marginBottom: 4 }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 12,
                      display: 'grid',
                      placeItems: 'center',
                      background: isActive ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
                      color: isActive ? 'var(--accent)' : 'var(--text-3)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={16} />
                  </div>
                  <span style={{ flex: 1, fontSize: '0.83rem', fontWeight: isActive ? 700 : 600 }}>{item.label}</span>
                  {badge && <span className={`badge ${isActive ? 'badge-accent' : 'badge-muted'}`}>{badge}</span>}
                </motion.button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {user && (
          <div className="sidebar-user-card" onClick={() => handleNavigate('settings')}>
            <img src={user.avatar} alt={user.name} className="sidebar-user-avatar" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sidebar-user-name">{user.preferences?.displayName || user.name}</div>
              <div className="sidebar-user-role">{user.role}</div>
            </div>
            <Settings size={15} color="var(--text-3)" />
          </div>
        )}

        {onOpenAssistant && (
          <button className="btn-secondary" onClick={onOpenAssistant} style={{ width: '100%', marginTop: '0.7rem' }}>
            <Bot size={14} /> Assistant
          </button>
        )}

        <button className="btn-ghost" onClick={() => handleNavigate('clients')} style={{ width: '100%', marginTop: '0.55rem', justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <BriefcaseBusiness size={14} /> Clients
          </span>
          <span className="badge badge-muted">Open</span>
        </button>

        <button className="btn-danger" onClick={logout} style={{ width: '100%', marginTop: '0.7rem' }}>
          <LogOut size={14} /> Abmelden
        </button>
      </div>
    </aside>
  );
};
