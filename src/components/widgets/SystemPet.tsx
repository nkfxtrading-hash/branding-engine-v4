import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles, Heart } from 'lucide-react';
import { getLeads } from '../../services/storage';
import { useFunnelStore } from '../../store/useFunnelStore';

export const SystemPet: React.FC = () => {
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const { pipelines } = useFunnelStore();

  useEffect(() => {
    // Calculate simple XP based on active usage
    const leads = getLeads();
    const score = leads.length * 10 + pipelines.length * 25;
    setXp(score);
    
    // Level 1: 0-100, Level 2: 100-300, Level 3: 300+
    if (score > 300) setLevel(3);
    else if (score > 100) setLevel(2);
    else setLevel(1);
  }, [pipelines]); // Re-calc on pipeline change

  const colors = {
    1: '#94a3b8', // Gray (Newbie)
    2: '#38bdf8', // Blue (Pro)
    3: '#f59e0b', // Gold (Master)
  };

  const currentColor = colors[level as keyof typeof colors];

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.05, transform: 'scale(3)' }}>
        <Bot size={100} />
      </div>

      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: 56, height: 56, borderRadius: '50%', background: `${currentColor}20`, border: `2px solid ${currentColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 15px ${currentColor}50`, zIndex: 10 }}
      >
        <Bot size={28} color={currentColor} />
      </motion.div>

      <div style={{ zIndex: 10, flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e5e5e5' }}>OS Companion</span>
          <span className="badge badge-muted" style={{ background: `${currentColor}30`, color: currentColor, border: `1px solid ${currentColor}50`, fontSize: '0.6rem' }}>LVL {level}</span>
        </div>
        
        <div style={{ fontSize: '0.75rem', color: '#a3a3a3', marginBottom: '0.5rem' }}>
          {level === 1 ? 'Ich bin noch klein. Akquiriere Leads!' : level === 2 ? 'Gute Arbeit! Die Pipeline füllt sich.' : 'Wir beherrschen das System!'}
        </div>

        {/* XP Bar */}
        <div style={{ width: '100%', height: 4, background: '#1a1a1a', borderRadius: 2, overflow: 'hidden' }}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((xp / (level * 150)) * 100, 100)}%` }}
            transition={{ duration: 1 }}
            style={{ height: '100%', background: currentColor }} 
          />
        </div>
        <div style={{ fontSize: '0.6rem', color: '#737373', marginTop: '0.2rem', textAlign: 'right' }}>
          {xp} XP
        </div>
      </div>
    </div>
  );
};
