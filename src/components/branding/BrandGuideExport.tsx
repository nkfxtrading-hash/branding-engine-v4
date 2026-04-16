import React, { useState } from 'react';
import { Download, CheckCircle, Copy, Zap, LayoutTemplate, Share2, Code2, Database } from 'lucide-react';
import type { Client } from '../../types/branding';
import { downloadBrandGuide } from '../../services/brandGuide';
import { saveClient, getSettings, createSnippet } from '../../services/storage';
import { triggerMakeWebhook } from '../../services/webhook';
import { useAuthStore } from '../../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  client: Client;
  selectedLogo: number;
  selectedTagline: number;
  onDone: () => void;
}

export const BrandGuideExport: React.FC<Props> = ({ client, selectedLogo, selectedTagline, onDone }) => {
  const [webhookStatus, setWebhookStatus] = useState<'' | 'loading' | 'success' | 'error'>('');
  const [vaultStatus, setVaultStatus] = useState<'' | 'loading' | 'success'>('');
  const settings = getSettings();
  const { user } = useAuthStore();

  const handleDownload = () => {
    const updated = { ...client, selectedLogo, selectedTagline };
    saveClient(updated);
    downloadBrandGuide(updated);
  };

  const handleWebhook = async (type: 'new_client' | 'create_website' | 'content_pack') => {
    if (!settings.makeBrandingWebhookUrl) {
      alert('Bitte zuerst die Make.com Webhook URL in den Einstellungen eintragen!');
      return;
    }
    setWebhookStatus('loading');
    try {
      const updated = { ...client, selectedLogo, selectedTagline };
      saveClient(updated);
      await triggerMakeWebhook(updated, type);
      setWebhookStatus('success');
      setTimeout(() => setWebhookStatus(''), 3000);
    } catch (e) {
      console.error(e);
      setWebhookStatus('error');
      alert('Fehler beim Senden an Make.com. Siehe Console.');
    }
  };

  const exportToVault = () => {
    setVaultStatus('loading');
    
    // Prepare the JSON payload
    const brandingJson = JSON.stringify(client.brandingData, null, 2);
    
    setTimeout(() => {
      createSnippet({
        title: `Theme Config: ${client.clientInfo.name}`,
        description: `Automatisch extrahierte Branding JSON für ${client.clientInfo.name} (${client.clientInfo.industry}). Ready to use für Tailwind oder CSS Modules.`,
        language: 'json',
        category: 'kunden',
        content: brandingJson,
        tags: ['Kunde', 'Branding', 'Theme', client.clientInfo.industry],
        author: user?.name || 'System',
        authorId: user?.id || 'system',
        isPublic: true
      });
      
      setVaultStatus('success');
      setTimeout(() => setVaultStatus(''), 4000);
    }, 1200); // Fake delay for awesome animation
  };

  return (
    <div style={{ marginTop: '2.5rem' }}>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* MAKE AUTOMATION COLUMN */}
        <div>
          <h3 className="heading-md" style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <Zap size={14} style={{ display: 'inline', marginRight: '6px', marginBottom: '-2px' }} />
            Live Schalten (Make.com Automationen)
          </h3>
          
          <div className="export-actions" style={{ marginTop: 0, borderTop: 'none', paddingTop: 0 }}>
            <button 
              className="btn-primary" 
              style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              onClick={() => handleWebhook('new_client')}
              disabled={webhookStatus === 'loading'}
            >
              {webhookStatus === 'loading' ? 'Sendet...' : webhookStatus === 'success' ? '✓ Gesendet!' : <><Share2 size={15} /> Branding an Make senden</>}
            </button>
            <button 
              className="btn-secondary" 
              onClick={() => handleWebhook('create_website')}
              disabled={webhookStatus === 'loading'}
            >
              <LayoutTemplate size={15} /> Website generieren (Framer)
            </button>
            <button 
              className="btn-secondary" 
              onClick={() => handleWebhook('content_pack')}
              disabled={webhookStatus === 'loading'}
            >
              <Copy size={15} /> Content-Paket triggern (Canva)
            </button>
          </div>
        </div>

        {/* CODE VAULT COLUMN */}
        <div>
          <h3 className="heading-md" style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <Database size={14} style={{ display: 'inline', marginRight: '6px', marginBottom: '-2px' }} />
            Developer Handoff
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <AnimatePresence mode="wait">
              {vaultStatus === '' && (
                <motion.button 
                  key="export-btn"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="btn-primary" 
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)', height: 48, boxShadow: '0 8px 24px rgba(139, 92, 246, 0.3)' }}
                  onClick={exportToVault}
                >
                  <Code2 size={16} /> JSON in Code Vault pushen
                </motion.button>
              )}
              
              {vaultStatus === 'loading' && (
                <motion.div 
                  key="loading-btn"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  style={{ height: 48, background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A78BFA', fontWeight: 600, fontSize: '0.9rem', gap: '0.5rem' }}
                >
                  <div className="spin-animation"><Code2 size={16} /></div> Extrahieren & Kompilieren...
                </motion.div>
              )}

              {vaultStatus === 'success' && (
                <motion.div 
                  key="success-btn"
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  style={{ height: 48, background: 'linear-gradient(135deg, #10B981, #059669)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.9rem', gap: '0.5rem', boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)' }}
                >
                  <CheckCircle size={18} /> JSON im Vault gespeichert!
                </motion.div>
              )}
            </AnimatePresence>

            <button className="btn-secondary" onClick={handleDownload} style={{ height: 48 }}>
              <Download size={15} /> Branding Guide PDF
            </button>
            <button className="btn-ghost" onClick={onDone} style={{ height: 48 }}>
              Zurück zum Dashboard
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
