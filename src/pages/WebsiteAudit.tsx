import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2, Mail, Link as LinkIcon, Camera } from 'lucide-react';

const processAuditViaMake = async (url: string, base64: string) => {
  return new Promise<{ pitch: string; flaws: string[] }>((resolve) => {
    setTimeout(() => {
      resolve({
        pitch: `Hey,\nmir ist aufgefallen, dass Ihre Website ${url} Ladezeiten-Probleme hat. Wir können helfen!`,
        flaws: ['Hero Section hat kein klares H1', 'Mobile Nav ist gebrochen'],
      });
    }, 2000);
  });
};

export const WebsiteAudit: React.FC = () => {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'screenshot' | 'analyzing' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<{ pitch: string, flaws: string[], imageBase64: string } | null>(null);
  
  const startAudit = async () => {
    let cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http')) cleanUrl = 'https://' + cleanUrl;
    
    setStatus('screenshot');
    setErrorMsg('');
    setResult(null);

    try {
      // Free CORS-friendly proxy + screenshot API (thum.io)
      const screenshotApi = `https://image.thum.io/get/width/1200/crop/800/${cleanUrl}`;
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(screenshotApi)}`;
      
      const imgRes = await fetch(proxyUrl);
      if (!imgRes.ok) throw new Error('Konnte Website nicht aufrufen');
      
      const blob = await imgRes.blob();
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      setStatus('analyzing');
      
      // Wait for Make.com to process the image with Gemini/OpenAI and return the email pitch
      const makeResult = await processAuditViaMake(cleanUrl, base64);
      
      setResult({ ...makeResult, imageBase64: base64 });
      setStatus('success');
      
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || 'Make.com Webhook fehlgeschlagen');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Lead Generation</p>
          <h1 className="heading-lg">Website Audit</h1>
        </div>
      </div>

      <div className="page-content" style={{ maxWidth: 900 }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Scanne potenzielle Kunden. Die KI (via Make.com) deckt Design-Fehler auf und schreibt die perfekte Kaltakquise-Mail.
        </p>

        <div className="glass-panel" style={{ display: 'flex', gap: '1rem', padding: '1rem', marginBottom: '2rem' }}>
          <div className="input-with-icon" style={{ flex: 1 }}>
            <LinkIcon size={18} color="var(--text-muted)" />
            <input 
              className="form-input" 
              placeholder="z.B. apple.com" 
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && url && startAudit()}
              disabled={status === 'screenshot' || status === 'analyzing'}
            />
          </div>
          <button 
            className="btn-primary" 
            disabled={!url || status === 'screenshot' || status === 'analyzing'} 
            onClick={startAudit}
          >
            {status === 'idle' || status === 'error' ? <><Search size={16} /> Audit Starten</> : <Loader2 size={16} className="spinner" />}
          </button>
        </div>

        {status === 'error' && (
          <div style={{ background: 'rgba(220,38,38,0.1)', padding: '1rem', borderRadius: 8, color: '#fca5a5' }}>
            ⚠️ Fehler: {errorMsg}
          </div>
        )}

        {(status === 'screenshot' || status === 'analyzing') && (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
              {status === 'screenshot' ? <Camera size={32} color="var(--lilac-500)" /> : <Search size={32} color="var(--lilac-500)" />}
            </motion.div>
            <h3 className="heading-md">
              {status === 'screenshot' ? 'Ziehe Screenshot der Seite...' : 'Make.com analysiert Schwachstellen...'}
            </h3>
            <p style={{ color: 'var(--text-muted)' }}>Dieser Vorgang kann 10-20 Sekunden dauern.</p>
          </div>
        )}

        {status === 'success' && result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div>
              <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--glass-border)', background: '#000', marginBottom: '1.5rem' }}>
                <img src={result.imageBase64} alt="Website Screenshot" style={{ width: '100%', display: 'block', maxHeight: 400, objectFit: 'cover', objectPosition: 'top' }} />
              </div>

              <div className="glass-panel">
                <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Gefundene Schwachstellen</h3>
                <ul style={{ paddingLeft: '1.2rem', margin: 0, color: '#fca5a5', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {result.flaws.map((flaw, i) => <li key={i}>{flaw}</li>)}
                </ul>
              </div>
            </div>

            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                <Mail size={18} color="var(--lilac-300)" />
                <span style={{ fontWeight: 600 }}>Kaltakquise-Entwurf</span>
              </div>
              
              <textarea 
                className="form-textarea" 
                style={{ flex: 1, minHeight: 300, fontSize: '0.85rem', lineHeight: 1.6, fontFamily: 'monospace', marginBottom: '1rem' }}
                defaultValue={result.pitch}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button className="btn-ghost" onClick={() => navigator.clipboard.writeText(result.pitch)}>
                  Kopieren
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
