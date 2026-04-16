import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Step1ClientInfo } from './Step1ClientInfo';
import { Step2StylePrefs } from './Step2StylePrefs';
import { Step3Generating } from './Step3Generating';
import { Step4Results } from './Step4Results';
import { ClientInfo, Client } from '../../types/branding';
import { generateBrandingViaMake } from '../../services/webhook';
import { createNewClient, saveClient, updateClientBranding } from '../../services/storage';
import { ArrowLeft } from 'lucide-react';
import { useFunnelStore } from '../../store/useFunnelStore';

interface BrandingWizardProps {
  onDone: (client: Client) => void;
  onCancel: () => void;
}

const STEP_LABELS = ['Kundendaten', 'Design-Stil', 'KI generiert', 'Ergebnis'];

const steps = [1, 2, 3, 4];

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:  (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

export const BrandingWizard: React.FC<BrandingWizardProps> = ({ onDone, onCancel }) => {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [clientInfo, setClientInfo] = useState<Partial<ClientInfo>>({});
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  const [genStep, setGenStep] = useState(0);
  const [error, setError] = useState('');

  const getErrorMessage = (cause: unknown) =>
    cause instanceof Error ? cause.message : 'Fehler beim Abrufen der Daten von Make.com.';

  const navigate = (next: number) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const handleStep1Done = (info: Partial<ClientInfo>) => {
    setClientInfo(prev => ({ ...prev, ...info }));
    navigate(2);
  };

  const handleStep2Done = async (styleInfo: Partial<ClientInfo>) => {
    const fullInfo: ClientInfo = { ...clientInfo, ...styleInfo } as ClientInfo;
    setClientInfo(fullInfo);
    navigate(3);

    const newClient = createNewClient(fullInfo) as Client;
    setCurrentClient(newClient);
    saveClient(newClient);

    try {
      setError('');
      setGenStep(0);
      
      const brandingData = await generateBrandingViaMake(fullInfo);
      
      setGenStep(6);
      const logos: string[] = [];
      
      updateClientBranding(newClient.id, brandingData, logos);
      const updatedClient: Client = {
        ...newClient,
        brandingData,
        logoImages: logos,
        status: 'done',
      };
      setCurrentClient(updatedClient);

      // AUTOMATIC CONNECTIVITY: Create a deal in the Funnel Pipeline
      const { createPipeline, attachBranding } = useFunnelStore.getState();
      const pipeline = createPipeline(
        `Webprojekt: ${updatedClient.clientInfo.name}`,
        updatedClient.id,
        5000 // Default estimated revenue for a new design deal
      );
      attachBranding(pipeline.id, updatedClient.id, brandingData);

      setTimeout(() => navigate(4), 600);
    } catch (cause: unknown) {
      setError(getErrorMessage(cause));
    }
  };

  return (
    <div className="wizard-container">
      {/* Back */}
      <button className="btn-ghost" style={{ marginBottom: '1.5rem' }} onClick={onCancel}>
        <ArrowLeft size={14} /> Zurück
      </button>

      {/* Step indicator */}
      <div className="wizard-steps" style={{ marginBottom: '2rem' }}>
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`wizard-step ${step === s ? 'active' : step > s ? 'done' : ''}`} style={{ flexDirection: 'column', flex: 'none', alignItems: 'center', gap: '0.35rem' }}>
              <div className="wizard-step-dot">
                {step > s ? '✓' : s}
              </div>
              <div className="wizard-step-label" style={{ textAlign: 'center', maxWidth: '70px' }}>{STEP_LABELS[i]}</div>
            </div>
            {i < steps.length - 1 && (
              <div className={`wizard-step-line${step > s ? ' done' : ''}`} style={{ marginBottom: '1.2rem', background: step > s ? 'var(--lilac-500)' : undefined }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.5rem', color: '#fca5a5', fontSize: '0.85rem' }}>
          ⚠ {error}
        </div>
      )}

      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
        >
          {step === 1 && <Step1ClientInfo initial={clientInfo} onNext={handleStep1Done} />}
          {step === 2 && <Step2StylePrefs initial={clientInfo} onNext={handleStep2Done} onBack={() => navigate(1)} />}
          {step === 3 && <Step3Generating genStep={genStep} error={error} onBack={() => navigate(2)} />}
          {step === 4 && currentClient && (
            <Step4Results client={currentClient} onDone={() => onDone(currentClient)} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
