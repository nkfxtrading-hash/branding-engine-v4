import React, { useState } from 'react';
import './index.css';
import { Sidebar } from './components/ui/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Clients } from './pages/Clients';
import { Settings } from './pages/Settings';
import { TeamBoard } from './pages/TeamBoard';
import { CRM } from './pages/CRM';
import { ContentCalendar } from './pages/ContentCalendar';
import { QuoteGenerator } from './pages/QuoteGenerator';
import { TimeTracker } from './pages/TimeTracker';
import { KnowledgeBase } from './pages/KnowledgeBase';
import { Analytics } from './pages/Analytics';
import { Security } from './pages/Security';
import { Handbook } from './pages/Handbook';
import { Messenger } from './pages/Messenger';
import { Login } from './pages/Login';
import { CodeVault } from './pages/CodeVault';
import { Games } from './pages/Games';
import { Subscriptions } from './pages/Subscriptions';
import { Onboarding } from './pages/Onboarding';
import { Tools } from './pages/Tools';
import { FragebogenGenerator } from './pages/FragebogenGenerator';
import { BrandingWizard } from './components/branding/BrandingWizard';
import { Page } from './types/branding';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useAuthStore } from './store/useAuthStore';
import { CommandPalette } from './components/ui/CommandPalette';
import { AIAssistant } from './components/ui/AIAssistant';
import { ComponentLibrary } from './pages/ComponentLibrary';
import { WebsiteBuilder } from './pages/WebsiteBuilder';
import { FunnelPipeline } from './pages/FunnelPipeline';
import { ComponentBuilder } from './pages/ComponentBuilder';
import { BrandingEngine } from './pages/BrandingEngine';
import { WebsiteGenerator } from './pages/WebsiteGenerator';
import { CreationGod } from './pages/CreationGod';
import { Deliverables } from './pages/Deliverables';

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -6 },
};

const FULL_HEIGHT_PAGES: Page[] = ['messenger', 'website-builder', 'creation-god', 'deliverables'];

function App() {
  const { isAuthenticated, user } = useAuthStore();
  const [page, setPage] = useState<Page>('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const shouldShowOnboarding = Boolean(
    isAuthenticated &&
    user &&
    (
      showOnboarding ||
      !localStorage.getItem(`mt_onboarding_done_${user.id}`)
    )
  );

  if (!isAuthenticated) return <Login />;

  if (shouldShowOnboarding) {
    return (
      <Onboarding
        onNavigate={(p) => { setShowOnboarding(false); setPage(p); }}
        onComplete={() => setShowOnboarding(false)}
      />
    );
  }

  const handleNavigate = (p: Page) => {
    if (p === 'onboarding') {
      setShowOnboarding(true);
    } else {
      setPage(p);
    }
    setIsMobileOpen(false);
  };

  const isFullHeight = FULL_HEIGHT_PAGES.includes(page);

  return (
    <div className="app-shell">
      <div
        className={`mobile-overlay ${isMobileOpen ? 'active' : ''}`}
        onClick={() => setIsMobileOpen(false)}
      />

      <button
        className="mobile-nav-toggle"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Navigation"
      >
        {isMobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      <Sidebar
        current={page}
        onNavigate={handleNavigate}
        mobileOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
      />

      <main className="main-content" style={{ overflow: isFullHeight ? 'hidden' : 'auto' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2, ease: [0.19, 1, 0.22, 1] }}
            style={{ height: isFullHeight ? '100vh' : 'auto' }}
          >
            {page === 'dashboard'     && <Dashboard onNavigate={handleNavigate} />}
            {page === 'team'          && <TeamBoard />}
            {page === 'crm'           && <CRM />}
            {page === 'calendar'      && <ContentCalendar />}
            {page === 'quotes'        && <QuoteGenerator />}
            {page === 'timetracker'   && <TimeTracker />}
            {page === 'messenger'     && <Messenger />}
            {page === 'hub'           && <KnowledgeBase />}
            {page === 'analytics'     && <Analytics />}
            {page === 'security'      && <Security />}
            {page === 'handbook'      && <Handbook />}
            {page === 'codevault'     && <CodeVault />}
            {page === 'games'         && <Games />}
            {page === 'subscriptions' && <Subscriptions />}
            {page === 'tools'         && <Tools />}
            { page === 'fragebogen'    && <FragebogenGenerator /> }
            { page === 'clients'       && <Clients onNavigate={handleNavigate} refreshKey={0} /> }
            { page === 'new-project'   && <BrandingWizard onDone={() => handleNavigate('clients')} onCancel={() => handleNavigate('clients')} /> }
            { page === 'settings'      && <Settings onResetOnboarding={() => setShowOnboarding(true)} /> }
            { page === 'component-library' && <ComponentLibrary /> }
            { page === 'website-builder'  && <WebsiteBuilder /> }
            { page === 'component-builder' && <ComponentBuilder /> }
            { page === 'funnel'           && <FunnelPipeline onNavigate={handleNavigate} /> }
            { page === 'branding-engine'  && <BrandingEngine onNavigate={handleNavigate} /> }
            { page === 'website-generator' && <WebsiteGenerator /> }
            { page === 'creation-god'     && <CreationGod /> }
            { page === 'deliverables'     && <Deliverables /> }
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Command Palette — Ctrl+K */}
      <CommandPalette onNavigate={handleNavigate} />

      {/* AI Assistant — Sidebar-triggered */}
      <AIAssistant
        onNavigate={handleNavigate}
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />
    </div>
  );
}

export default App;
