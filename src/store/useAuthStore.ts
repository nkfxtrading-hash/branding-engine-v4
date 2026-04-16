import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'Admin' | 'Management' | 'Sales' | 'Marketing' | 'Development' | 'Design';
export type AccentColor = 'lilac' | 'blue' | 'emerald' | 'orange' | 'rose' | 'cyan';

export interface UserPreferences {
  accentColor: AccentColor;
  defaultPage: string;
  displayName: string;
  visibleSections: {
    communication: boolean;
    management: boolean;
    sales: boolean;
    marketing: boolean;
    resources: boolean;
    ai: boolean;
  };
  visibleWidgets: {
    webSprints: boolean;
    leads: boolean;
    quotes: boolean;
    revenue: boolean;
    liveWebsites: boolean;
    mockups: boolean;
  };
  compactMode: boolean;
  showAvatarInSidebar: boolean;
}

const DEFAULT_PREFS: UserPreferences = {
  accentColor: 'lilac',
  defaultPage: 'dashboard',
  displayName: '',
  visibleSections: {
    communication: true, management: true, sales: true,
    marketing: true, resources: true, ai: true,
  },
  visibleWidgets: {
    webSprints: true, leads: true, quotes: true,
    revenue: true, liveWebsites: true, mockups: true,
  },
  compactMode: false,
  showAvatarInSidebar: true,
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  crossAccess?: UserRole[];
  preferences: UserPreferences;
}

export const ACCENT_COLORS: Record<AccentColor, { primary: string; glow: string; name: string }> = {
  lilac:   { primary: '#8A4FFF', glow: 'rgba(138,79,255,0.35)',  name: 'Lilac'   },
  blue:    { primary: '#3B82F6', glow: 'rgba(59,130,246,0.35)',  name: 'Blue'    },
  emerald: { primary: '#10B981', glow: 'rgba(16,185,129,0.35)',  name: 'Emerald' },
  orange:  { primary: '#F59E0B', glow: 'rgba(245,158,11,0.35)',  name: 'Orange'  },
  rose:    { primary: '#F43F5E', glow: 'rgba(244,63,94,0.35)',   name: 'Rose'    },
  cyan:    { primary: '#06B6D4', glow: 'rgba(6,182,212,0.35)',   name: 'Cyan'    },
};

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Georg',     email: 'georg@medientrupp.de',     role: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Georg&backgroundColor=b6e3f4',    preferences: { ...DEFAULT_PREFS, accentColor: 'lilac'   } },
  { id: '2', name: 'Lukas',     email: 'lukas@medientrupp.de',     role: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lukas&backgroundColor=d1d4f9',    preferences: { ...DEFAULT_PREFS, accentColor: 'blue'    } },
  { id: '3', name: 'Nikita',    email: 'nikita@medientrupp.de',    role: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nikita&backgroundColor=c0aede',   preferences: { ...DEFAULT_PREFS, accentColor: 'emerald' } },
  { id: '4', name: 'Nick',      email: 'nick@medientrupp.de',      role: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nick&backgroundColor=ffd5dc',    preferences: { ...DEFAULT_PREFS, accentColor: 'orange'  } },
  { id: '5', name: 'Christian', email: 'christian@medientrupp.de', role: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Christian&backgroundColor=b5ead7', preferences: { ...DEFAULT_PREFS, accentColor: 'cyan'    } },
];

// Per-user preferences storage (survives logout/login)
const PREFS_KEY = (id: string) => `mt_prefs_v2_${id}`;

function loadStoredPrefs(userId: string): UserPreferences | null {
  try {
    const raw = localStorage.getItem(PREFS_KEY(userId));
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function persistPrefs(userId: string, prefs: UserPreferences) {
  try { localStorage.setItem(PREFS_KEY(userId), JSON.stringify(prefs)); } catch {}
}

function applyAccent(color: AccentColor) {
  const a = ACCENT_COLORS[color];
  document.documentElement.style.setProperty('--accent', a.primary);
  document.documentElement.style.setProperty('--accent-glow', a.glow);
  document.documentElement.style.setProperty('--accent-dim', a.primary + '18');
  document.documentElement.style.setProperty('--accent-text', a.primary === '#8A4FFF' ? '#C4A0FF' : a.primary);
}

function applyCompactMode(compact: boolean) {
  document.body.classList.toggle('compact', compact);
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (mockUser: User) => void;
  logout: () => void;
  hasAccessTo: (r: UserRole) => boolean;
  updateUser: (fields: Partial<User>) => void;
  setPreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
  setNestedPreference: <K extends keyof UserPreferences>(key: K, subKey: string, value: boolean) => void;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,

  login: (mockUser) => {
    // Merge default mock preferences with any previously saved user-specific prefs
    const stored = loadStoredPrefs(mockUser.id);
    const merged: User = {
      ...mockUser,
      preferences: stored
        ? { ...DEFAULT_PREFS, ...mockUser.preferences, ...stored }
        : mockUser.preferences,
    };
    applyAccent(merged.preferences.accentColor);
    applyCompactMode(merged.preferences.compactMode);
    set({ user: merged, isAuthenticated: true });
  },

  logout: () => {
    applyAccent('lilac');
    applyCompactMode(false);
    set({ user: null, isAuthenticated: false });
  },

  hasAccessTo: (requiredRole) => {
    const { user } = get();
    if (!user) return false;
    if (user.role === 'Admin' || user.role === 'Management') return true;
    if (user.role === requiredRole) return true;
    if (user.crossAccess?.includes(requiredRole)) return true;
    return false;
  },

  updateUser: (fields) => {
    const { user } = get();
    if (!user) return;
    set({ user: { ...user, ...fields } });
  },

  setPreference: (key, value) => {
    const { user } = get();
    if (!user) return;
    const prefs: UserPreferences = { ...user.preferences, [key]: value };
    const updated: User = { ...user, preferences: prefs };
    if (key === 'accentColor') applyAccent(value as AccentColor);
    if (key === 'compactMode') applyCompactMode(value as boolean);
    persistPrefs(user.id, prefs);
    set({ user: updated });
  },

  setNestedPreference: (key, subKey, value) => {
    const { user } = get();
    if (!user) return;
    const section = user.preferences[key] as Record<string, boolean>;
    const prefs: UserPreferences = { ...user.preferences, [key]: { ...section, [subKey]: value } };
    const updated: User = { ...user, preferences: prefs };
    persistPrefs(user.id, prefs);
    set({ user: updated });
  },
}));
