import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: number | string;
  icon: LucideIcon;
  change: string;
  up: boolean;
}

export const StatsCard: React.FC<Props> = ({ label, value, icon: Icon, change, up }) => {
  return (
    <motion.div
      className="glass-panel stat-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="stat-value">{value}</div>
        <div style={{ padding: '0.5rem', background: 'rgba(111,78,124,0.12)', borderRadius: 8 }}>
          <Icon size={16} color="var(--lilac-300)" />
        </div>
      </div>
      <div className="stat-label">{label}</div>
      <div className={`stat-change ${up ? 'up' : 'neutral'}`}>{change}</div>
    </motion.div>
  );
};
