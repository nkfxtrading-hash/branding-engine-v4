import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hash, Send, Paperclip, FileCode2, Copy, Check, Menu, X } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore, ChatMessage } from '../store/useChatStore';
import { uploadFile, formatFileSize } from '../services/supabase';
import { logActivity } from '../services/storage';

const CHANNELS = [
  { id: 'general',  name: 'general',       emoji: '💬', desc: 'Allgemeine Kommunikation' },
  { id: 'dev',      name: 'development',   emoji: '⚙️', desc: 'Code, Bugs, Deployments'  },
  { id: 'design',   name: 'design-assets', emoji: '🎨', desc: 'Designs, Assets, Brand'     },
  { id: 'sales',    name: 'sales',         emoji: '🚀', desc: 'Leads, Deals, Angebote'   },
  { id: 'ai',       name: 'ai-output',     emoji: '✦',  desc: 'KI-Outputs & Mockups'     },
];

const MAX_FILE_MB = 5;

export const Messenger: React.FC = () => {
  const { user } = useAuthStore();
  const { messages, addMessage, initRealtime } = useChatStore();

  const [channel, setChannel]           = useState('general');
  const [text, setText]                 = useState('');
  const [codeMode, setCodeMode]         = useState(false);
  const [codeName, setCodeName]         = useState('');
  const [codeContent, setCodeContent]   = useState('');
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const [uploading, setUploading]       = useState(false);
  const [uploadError, setUploadError]   = useState<string | null>(null);

  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLTextAreaElement>(null);
  const fileRef    = useRef<HTMLInputElement>(null);

  useEffect(() => { initRealtime(); }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, channel]);

  const channelMsgs = messages.filter(m => m.channelId === channel);

  const send = () => {
    if (!user) return;
    const hasText = text.trim();
    const hasCode = codeMode && codeName && codeContent;
    if (!hasText && !hasCode) return;

    addMessage({
      channelId: channel,
      senderId: user.id,
      senderName: user.preferences?.displayName || user.name,
      senderAvatar: user.avatar,
      text: text.trim(),
      components: hasCode ? [{ name: codeName.endsWith('.tsx') || codeName.endsWith('.jsx') || codeName.endsWith('.ts') || codeName.endsWith('.js') ? codeName : `${codeName}.tsx`, content: codeContent }] : undefined,
    });

    logActivity('message_sent', user.preferences?.displayName || user.name, user.id, `#${channel}`, text.trim().slice(0, 60));
    setText('');
    setCodeMode(false);
    setCodeName('');
    setCodeContent('');
    inputRef.current?.focus();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    e.target.value = '';

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setUploadError(`Maximale Dateigröße: ${MAX_FILE_MB}MB`);
      setTimeout(() => setUploadError(null), 4000);
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadFile(file);
      const icon = getFileIcon(result.mimeType, result.name);
      const isImage = result.mimeType.startsWith('image/');

      addMessage({
        channelId: channel,
        senderId: user.id,
        senderName: user.preferences?.displayName || user.name,
        senderAvatar: user.avatar,
        text: '',
        components: [{
          name: `__file__${result.name}||${result.url}||${result.mimeType}||${formatFileSize(result.size)}`,
          content: isImage ? result.url : `${icon} ${result.name}\n${formatFileSize(result.size)}\n${result.url}`,
        }],
      });
      logActivity('file_uploaded', user.name, user.id, result.name, `${formatFileSize(result.size)}`, undefined, 'messenger');
    } catch (err: any) {
      setUploadError(err.message || 'Upload fehlgeschlagen. Erstelle zuerst den "uploads" Bucket in Supabase → Storage.');
      setTimeout(() => setUploadError(null), 6000);
    } finally {
      setUploading(false);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh)', background: 'var(--bg-app)', position: 'relative', overflow: 'hidden' }}>
      {/* Hidden file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.pdf,.tsx,.ts,.js,.jsx,.zip,.csv,.json,.mp4"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40, backdropFilter: 'blur(4px)' }} />
      )}

      {/* ── Channel Sidebar ── */}
      <div
        className="messenger-chan-sidebar"
        style={{ width: 240, background: 'rgba(10,9,16,0.98)', borderRight: '1px solid var(--border-1)', display: 'flex', flexDirection: 'column', flexShrink: 0, position: 'absolute', top: 0, bottom: 0, left: sidebarOpen ? 0 : -240, zIndex: 50, transition: 'left 0.3s var(--ease)' }}
      >
        <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Team Messenger</div>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-3)', marginTop: 2 }}>Medientrupp · Live <span style={{ color: 'var(--green)' }}>●</span></div>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, padding: '0.75rem 0.5rem', overflowY: 'auto' }}>
          <div style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0.5rem 0.5rem 0.35rem' }}>Channels</div>
          {CHANNELS.map(ch => {
            const unread = messages.filter(m => m.channelId === ch.id).length;
            return (
              <button
                key={ch.id}
                onClick={() => { setChannel(ch.id); setSidebarOpen(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', width: '100%', padding: '0.55rem 0.75rem', border: 'none', borderRadius: 8, cursor: 'pointer', background: channel === ch.id ? 'var(--accent-dim)' : 'transparent', color: channel === ch.id ? 'var(--accent-text)' : 'var(--text-3)', fontFamily: 'var(--font)', fontSize: '0.82rem', fontWeight: channel === ch.id ? 600 : 400, transition: 'all 0.15s', textAlign: 'left' }}
              >
                <span style={{ opacity: channel === ch.id ? 1 : 0.7, fontSize: '0.9rem' }}>{ch.emoji}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>#  {ch.name}</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-3)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.desc}</div>
                </div>
                {channel === ch.id && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>

        {user && (
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <img src={user.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--border-2)' }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.preferences?.displayName || user.name}</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--green)' }}>● Online</div>
            </div>
          </div>
        )}
      </div>

      <style>{`@media(min-width:769px){.messenger-chan-sidebar{position:static!important;flex-shrink:0;}}`}</style>

      {/* ── Main Chat ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {/* Header (Desktop + Mobile Header) */}
        <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(10,9,16,0.9)', backdropFilter: 'blur(12px)', flexShrink: 0 }}>
          <span style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, background: 'var(--bg-raised)', borderRadius: 10 }}>{CHANNELS.find(c => c.id === channel)?.emoji}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>#{CHANNELS.find(c => c.id === channel)?.name}</div>
            <div className="desktop-only" style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{CHANNELS.find(c => c.id === channel)?.desc}</div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)', background: 'var(--accent-dim)', padding: '0.35rem 0.75rem', borderRadius: 99 }}>
            {channelMsgs.length}
          </div>
        </div>

        {/* Mobile Horizontal Channel Switcher */}
        <div className="mobile-only" style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-1)', background: 'var(--bg-app)', scrollbarWidth: 'none' }}>
          {CHANNELS.map(ch => (
            <button
              key={ch.id}
              onClick={() => setChannel(ch.id)}
              style={{
                flexShrink: 0, padding: '0.4rem 0.8rem', borderRadius: 20, fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', border: '1px solid',
                background: channel === ch.id ? 'var(--accent)' : 'var(--bg-raised)',
                color: channel === ch.id ? '#fff' : 'var(--text-2)',
                borderColor: channel === ch.id ? 'var(--accent)' : 'var(--border-2)',
                display: 'flex', alignItems: 'center', gap: '0.4rem'
              }}
            >
              <span>{ch.emoji}</span> {ch.name}
            </button>
          ))}
        </div>
        <style>{`
          .mobile-only { display: none !important; }
          @media(max-width: 768px) {
            .mobile-only { display: flex !important; }
            .desktop-only { display: none !important; }
            .messenger-chan-sidebar { display: none !important; }
          }
        `}</style>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {channelMsgs.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: '0.875rem', padding: '4rem 1rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{CHANNELS.find(c => c.id === channel)?.emoji}</div>
              <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-2)' }}>#{CHANNELS.find(c => c.id === channel)?.name}</div>
              {CHANNELS.find(c => c.id === channel)?.desc}<br />
              <span style={{ opacity: 0.6, fontSize: '0.78rem' }}>Schreibe die erste Nachricht!</span>
            </div>
          )}
          {channelMsgs.map(msg => (
            <MsgBubble key={msg.id} msg={msg} isMe={msg.senderId === user?.id} />
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Upload error */}
        <AnimatePresence>
          {uploadError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ margin: '0 1rem', padding: '0.65rem 1rem', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--r-md)', color: 'var(--red)', fontSize: '0.8rem' }}
            >
              ⚠️ {uploadError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Code attach form */}
        <AnimatePresence>
          {codeMode && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden', borderTop: '1px solid var(--border-accent)', background: 'var(--bg-raised)' }}
            >
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent-text)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <FileCode2 size={14} /> React Komponente anhängen
                  </span>
                  <button onClick={() => setCodeMode(false)} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer' }}><X size={16} /></button>
                </div>
                <input className="form-input" placeholder="Dateiname (z.B. Button.tsx)" value={codeName} onChange={e => setCodeName(e.target.value)} />
                <textarea
                  className="form-textarea"
                  placeholder="Code hier einfügen..."
                  value={codeContent}
                  onChange={e => setCodeContent(e.target.value)}
                  rows={5}
                  style={{ fontFamily: "'Fira Code', 'Courier New', monospace", fontSize: '0.8rem' }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input */}
        <div style={{ padding: '0.875rem 1.25rem', borderTop: '1px solid var(--border-1)', background: 'rgba(10,9,16,0.95)', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end', background: 'var(--bg-raised)', border: '1px solid var(--border-2)', borderRadius: 12, padding: '0.5rem 0.5rem 0.5rem 0.75rem', transition: 'border-color 0.2s' }}>
            {/* File upload */}
            <button
              onClick={() => fileRef.current?.click()}
              title="Datei hochladen (bis 5MB)"
              disabled={uploading}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: uploading ? 'var(--accent)' : 'var(--text-3)', padding: '0.35rem', borderRadius: 6, transition: '0.2s', display: 'flex', flexShrink: 0 }}
            >
              {uploading ? (
                <div style={{ width: 18, height: 18, border: '2px solid var(--border-2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
              ) : (
                <Paperclip size={18} />
              )}
            </button>
            {/* Code attach */}
            <button
              onClick={() => setCodeMode(!codeMode)}
              title="Code-Snippet anhängen"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: codeMode ? 'var(--accent)' : 'var(--text-3)', padding: '0.35rem', borderRadius: 6, transition: '0.2s', display: 'flex', flexShrink: 0 }}
            >
              <FileCode2 size={18} />
            </button>

            <textarea
              ref={inputRef}
              placeholder={`Nachricht an #${CHANNELS.find(c => c.id === channel)?.name}...`}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={onKey}
              rows={1}
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text-1)', fontFamily: 'var(--font)', fontSize: '0.875rem', resize: 'none', lineHeight: 1.5, padding: '0.35rem 0', maxHeight: 140 }}
            />
            <button
              onClick={send}
              disabled={!text.trim() && !(codeMode && codeName && codeContent)}
              className="btn-primary"
              style={{ padding: '0.45rem 0.875rem', borderRadius: 8, flexShrink: 0 }}
            >
              <Send size={16} />
            </button>
          </div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-3)', marginTop: 5, paddingLeft: 4 }}>
            Enter zum Senden · Shift+Enter für neue Zeile · 📎 Datei (max 5MB) · &lt;/&gt; Code-Anhang
          </div>
        </div>
      </div>
    </div>
  );
};

const MsgBubble = ({ msg, isMe }: { msg: ChatMessage; isMe: boolean }) => {
  // Check if it's a file component
  const fileComp = msg.components?.find(c => c.name.startsWith('__file__'));
  const codeComps = msg.components?.filter(c => !c.name.startsWith('__file__'));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', gap: '0.75rem', flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-start' }}
    >
      <img
        src={msg.senderAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderName}`}
        alt={msg.senderName}
        style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid var(--border-2)', flexShrink: 0, background: 'var(--bg-raised)' }}
      />
      <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginBottom: 4, flexDirection: isMe ? 'row-reverse' : 'row' }}>
          <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>{msg.senderName}</span>
          <span style={{ fontSize: '0.6rem', color: 'var(--text-3)' }}>
            {new Date(msg.timestamp).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {msg.text && (
          <div style={{
            background: isMe ? 'var(--accent)' : 'var(--bg-raised)',
            color: isMe ? '#fff' : 'var(--text-1)',
            padding: '0.65rem 0.9rem',
            borderRadius: isMe ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
            border: isMe ? 'none' : '1px solid var(--border-1)',
            fontSize: '0.875rem', lineHeight: 1.55, wordBreak: 'break-word',
            boxShadow: isMe ? '0 4px 16px var(--accent-glow)' : 'none',
          }}>
            {msg.text}
          </div>
        )}

        {fileComp && <FileCard comp={fileComp} />}
        {codeComps?.map((comp, i) => <CodeBlock key={i} comp={comp} />)}
      </div>
    </motion.div>
  );
};

const FileCard = ({ comp }: { comp: { name: string; content: string } }) => {
  // Parse file metadata from name: __file__name||url||mime||size
  const parts = comp.name.replace('__file__', '').split('||');
  const [name, url, mimeType, size] = parts;
  const isImage = mimeType?.startsWith('image/');
  const icon = getFileIcon(mimeType || '', name || '');

  if (isImage) {
    return (
      <div style={{ marginTop: 6, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-2)', maxWidth: 320 }}>
        <img src={url || comp.content} alt={name} style={{ width: '100%', display: 'block', maxHeight: 280, objectFit: 'cover' }} />
        <div style={{ padding: '0.5rem 0.75rem', background: 'var(--bg-raised)', fontSize: '0.72rem', color: 'var(--text-3)', display: 'flex', justifyContent: 'space-between' }}>
          <span>{name}</span><span>{size}</span>
        </div>
      </div>
    );
  }

  return (
    <a
      href={url} target="_blank" rel="noopener noreferrer"
      style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'var(--bg-raised)', border: '1px solid var(--border-2)', borderRadius: 10, textDecoration: 'none', color: 'var(--text-1)', transition: 'border-color 0.2s', maxWidth: 320 }}
    >
      <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
        <div style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{size} · Herunterladen →</div>
      </div>
    </a>
  );
};

const CodeBlock = ({ comp }: { comp: { name: string; content: string } }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(comp.content); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div style={{ marginTop: 6, background: '#0d0c13', border: '1px solid var(--border-accent)', borderRadius: 10, overflow: 'hidden', width: '100%', maxWidth: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.45rem 0.875rem', background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-text)', fontSize: '0.75rem', fontWeight: 600 }}>
          <FileCode2 size={13} style={{ flexShrink: 0 }} />{comp.name}
        </div>
        <button onClick={copy} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex', padding: 2 }}>
          {copied ? <Check size={13} color="var(--green)" /> : <Copy size={13} />}
        </button>
      </div>
      <pre style={{ margin: 0, padding: '0.875rem', fontSize: '0.75rem', color: '#e2e8f0', overflowX: 'auto', maxHeight: 280, lineHeight: 1.55 }}>
        <code>{comp.content}</code>
      </pre>
    </div>
  );
};

function getFileIcon(mimeType: string, name: string): string {
  if (mimeType?.startsWith('image/'))    return '🖼️';
  if (mimeType === 'application/pdf')    return '📄';
  if (name.endsWith('.tsx') || name.endsWith('.ts') || name.endsWith('.js') || name.endsWith('.jsx')) return '⚛️';
  if (name.endsWith('.zip') || name.endsWith('.rar')) return '📦';
  if (name.endsWith('.mp4') || name.endsWith('.mov')) return '🎬';
  return '📎';
}
