import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  steps: string[];
  currentStepIndex: number;
}

export const LoadingOverlay: React.FC<Props> = ({ steps, currentStepIndex }) => {
  return (
    <div className="generating-screen">
      <div style={{ position: 'relative' }}>
        <div className="generating-ring" />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem', color: 'var(--lilac-100)'
        }}>✦</div>
      </div>

      <div>
        <h3 className="heading-md text-gradient" style={{ marginBottom: '0.35rem' }}>
          KI generiert Branding...
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          Powered by Google Gemini 2.0 Flash + Imagen 3
        </p>
      </div>

      <div className="generating-steps">
        {steps.map((label, i) => (
          <motion.div
            key={i}
            className={`gen-step${i === currentStepIndex ? ' active' : i < currentStepIndex ? ' done' : ''}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: i <= currentStepIndex ? 1 : 0.3, x: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div className="gen-step-dot" />
            {label}
          </motion.div>
        ))}
      </div>
    </div>
  );
};
