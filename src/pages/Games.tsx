import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gamepad2, RotateCcw, Trophy, ChevronLeft, Heart } from 'lucide-react';
import { getLeads, getTasks, getActivity } from '../services/storage';

type GameType = null | 'snake' | 'memory' | 'reaction' | 'pet';

export const Games: React.FC = () => {
  const [game, setGame] = useState<GameType>(null);

  const games = [
    { id: 'pet' as GameType, name: 'Agency Pet', emoji: '🐾', desc: 'Dein virtuelles Haustier. Es wächst mit deiner Arbeit!', color: '#E879F9' },
    { id: 'snake' as GameType, name: 'Snake', emoji: '🐍', desc: 'Klassiker. Pfeiltasten zum Steuern.', color: '#4ADE80' },
    { id: 'memory' as GameType, name: 'Memory', emoji: '🧠', desc: 'Finde alle Paare. Trainiert das Gedächtnis.', color: '#C084FC' },
    { id: 'reaction' as GameType, name: 'Reaktionstest', emoji: '⚡', desc: 'Wie schnell bist du? Klick wenn es grün wird.', color: '#FACC15' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Kurze Pause gefällig?</p>
          <h1 className="heading-lg"><Gamepad2 size={20} color="var(--accent)" /> Spieleecke</h1>
        </div>
        {game && (
          <button className="btn-secondary" onClick={() => setGame(null)}>
            <ChevronLeft size={15} /> Zurück
          </button>
        )}
      </div>

      <div className="page-content">
        {!game && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
            {games.map((g, i) => (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel"
                onClick={() => setGame(g.id)}
                style={{ padding: '2rem', cursor: 'pointer', textAlign: 'center', borderColor: 'transparent', transition: 'all 0.2s' }}
                whileHover={{ y: -4, borderColor: g.color + '40' }}
              >
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{g.emoji}</div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{g.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', lineHeight: 1.5 }}>{g.desc}</div>
              </motion.div>
            ))}
          </div>
        )}

        {game === 'pet' && <AgencyPet />}
        {game === 'snake' && <SnakeGame />}
        {game === 'memory' && <MemoryGame />}
        {game === 'reaction' && <ReactionGame />}
      </div>
    </div>
  );
};

// ── AGENCY PET (Tamagotchi) ──
const PET_STAGES = [
  { name: 'Ei', emoji: '🥚', minXP: 0, desc: 'Dein Pet schlüpft bald...' },
  { name: 'Baby', emoji: '🐣', minXP: 5, desc: 'Frisch geschlüpft! Füttere es mit Leads!' },
  { name: 'Kind', emoji: '🐥', minXP: 20, desc: 'Es wächst! Mehr Tasks erledigen!' },
  { name: 'Teenager', emoji: '🦊', minXP: 50, desc: 'Schon ganz schön groß!' },
  { name: 'Erwachsen', emoji: '🦁', minXP: 100, desc: 'Stolz und stark wie deine Agentur!' },
  { name: 'Legende', emoji: '🐉', minXP: 200, desc: 'LEGENDÄR! Dein Pet ist ein Drache!' },
];

const PET_COLORS = ['#8B5CF6', '#E879F9', '#06B6D4', '#4ADE80', '#FACC15', '#F97316', '#EF4444', '#EC4899'];

const AgencyPet: React.FC = () => {
  // Calculate XP from real activity
  const leads = getLeads();
  const tasks = getTasks();
  const activities = getActivity();

  const leadsXP = leads.length * 3;
  const tasksXP = tasks.filter((t: any) => t.status === 'done').length * 5;
  const activityXP = Math.floor(activities.length * 0.5);
  const totalXP = leadsXP + tasksXP + activityXP;

  const currentStage = [...PET_STAGES].reverse().find(s => totalXP >= s.minXP) || PET_STAGES[0];
  const stageIdx = PET_STAGES.indexOf(currentStage);
  const nextStage = PET_STAGES[stageIdx + 1];
  const progress = nextStage ? ((totalXP - currentStage.minXP) / (nextStage.minXP - currentStage.minXP)) * 100 : 100;

  // Color based on activity
  const colorIdx = Math.floor(totalXP / 10) % PET_COLORS.length;
  const petColor = PET_COLORS[colorIdx];

  // Mood
  const recentActivity = activities.length > 0 ? Date.now() - new Date(activities[activities.length - 1]?.createdAt || 0).getTime() : Infinity;
  const isHappy = recentActivity < 3600000; // Active in last hour
  const mood = isHappy ? '😄' : recentActivity < 86400000 ? '😊' : '😴';

  // Pet name
  const [petName, setPetName] = useState(() => localStorage.getItem('mt_pet_name') || 'Medien-Pet');
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(petName);

  const saveName = () => {
    setPetName(nameInput);
    localStorage.setItem('mt_pet_name', nameInput);
    setEditing(false);
  };

  // Petting animation
  const [petted, setPetted] = useState(false);
  const handlePet = () => {
    setPetted(true);
    setTimeout(() => setPetted(false), 1200);
  };

  return (
    <div style={{ maxWidth: 400, margin: '0 auto', textAlign: 'center' }}>
      {/* Pet Display */}
      <motion.div
        className="glass-panel"
        style={{
          padding: '2.5rem 2rem', marginBottom: '1.25rem',
          background: `radial-gradient(circle at 50% 60%, ${petColor}12, transparent 70%)`,
          borderColor: `${petColor}25`,
          cursor: 'pointer', position: 'relative', overflow: 'hidden',
        }}
        onClick={handlePet}
        whileTap={{ scale: 0.97 }}
      >
        {/* Background glow */}
        <div style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(circle at 50% 50%, ${petColor}08, transparent 60%)`,
          pointerEvents: 'none',
        }} />

        {/* Mood */}
        <div style={{ position: 'absolute', top: 12, right: 16, fontSize: '1.2rem' }}>{mood}</div>

        {/* Pet */}
        <motion.div
          animate={petted ? { scale: [1, 1.3, 0.9, 1.1, 1], rotate: [0, 10, -10, 5, 0] } : { y: [0, -6, 0] }}
          transition={petted ? { duration: 0.8 } : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ fontSize: '5rem', marginBottom: '1rem', position: 'relative', zIndex: 1 }}
        >
          {currentStage.emoji}
        </motion.div>

        {/* Hearts on pet */}
        <AnimatePresence>
          {petted && (
            <>
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, y: 0, x: (i - 1) * 30, scale: 0 }}
                  animate={{ opacity: 0, y: -60, scale: 1.2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  style={{
                    position: 'absolute', top: '35%', left: '50%',
                    transform: 'translateX(-50%)', fontSize: '1.5rem',
                  }}
                >
                  <Heart size={18} color={petColor} fill={petColor} />
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Name */}
        {editing ? (
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center' }}>
            <input
              className="form-input"
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveName()}
              style={{ width: 140, textAlign: 'center', fontSize: '0.9rem' }}
              autoFocus
            />
            <button className="btn-ghost" onClick={saveName} style={{ padding: '0.3rem' }}>✓</button>
          </div>
        ) : (
          <div onClick={e => { e.stopPropagation(); setEditing(true); }} style={{ cursor: 'text' }}>
            <div style={{ fontWeight: 800, fontSize: '1.2rem', color: '#fff', marginBottom: '0.15rem' }}>{petName}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{currentStage.name} · Klicke zum Umbenennen</div>
          </div>
        )}
      </motion.div>

      {/* Stage Progress */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Level: {currentStage.name}
          </span>
          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: petColor }}>
            {totalXP} XP
          </span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)', overflow: 'hidden', marginBottom: '0.5rem' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{ height: '100%', borderRadius: 4, background: `linear-gradient(90deg, ${petColor}, ${petColor}80)` }}
          />
        </div>
        {nextStage && (
          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
            Noch {nextStage.minXP - totalXP} XP bis "{nextStage.name}" {nextStage.emoji}
          </div>
        )}
        <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginTop: '0.75rem', lineHeight: 1.6 }}>
          {currentStage.desc}
        </p>
      </div>

      {/* XP Breakdown */}
      <div className="glass-panel" style={{ padding: '1rem' }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
          Wie dein Pet wächst
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { label: 'Leads erstellt', value: leads.length, xp: leadsXP, icon: '👤', per: '3 XP pro Lead' },
            { label: 'Tasks erledigt', value: tasks.filter((t: any) => t.status === 'done').length, xp: tasksXP, icon: '✅', per: '5 XP pro Task' },
            { label: 'Aktivitäten', value: activities.length, xp: activityXP, icon: '⚡', per: '0.5 XP pro Aktion' },
          ].map(item => (
            <div key={item.label} style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.6rem 0.75rem', borderRadius: 10,
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.04)',
            }}>
              <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{item.label}</div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-3)' }}>{item.per}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: petColor }}>{item.value}</div>
                <div style={{ fontSize: '0.55rem', color: 'var(--text-3)' }}>+{item.xp} XP</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '0.75rem', fontSize: '0.68rem', color: 'var(--text-3)', fontStyle: 'italic' }}>
          Tipp: Je mehr du im System arbeitest, desto schneller wächst dein Pet! 🚀
        </div>
      </div>

      {/* Pet Color */}
      <div style={{ marginTop: '0.75rem', display: 'flex', gap: 4, justifyContent: 'center' }}>
        {PET_COLORS.map((c, i) => (
          <div key={c} style={{
            width: 12, height: 12, borderRadius: '50%', background: c,
            opacity: i === colorIdx ? 1 : 0.2,
            border: i === colorIdx ? '2px solid #fff' : 'none',
            transition: 'all 0.3s',
          }} />
        ))}
      </div>
      <div style={{ fontSize: '0.62rem', color: 'var(--text-3)', marginTop: '0.25rem' }}>
        Farbe ändert sich alle 10 XP
      </div>
    </div>
  );
};

// ── SNAKE GAME ──
const GRID = 20;
const CELL = 18;
type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Pos = [number, number];

const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('mt_snake_hi') || '0'));
  const [gameOver, setGameOver] = useState(false);
  const gameRef = useRef({ snake: [[10, 10]] as Pos[], dir: 'RIGHT' as Dir, food: [5, 5] as Pos, running: true });

  const reset = useCallback(() => {
    gameRef.current = { snake: [[10, 10]], dir: 'RIGHT', food: [Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)], running: true };
    setScore(0);
    setGameOver(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const handleKey = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (e.key === 'ArrowUp' && g.dir !== 'DOWN') g.dir = 'UP';
      if (e.key === 'ArrowDown' && g.dir !== 'UP') g.dir = 'DOWN';
      if (e.key === 'ArrowLeft' && g.dir !== 'RIGHT') g.dir = 'LEFT';
      if (e.key === 'ArrowRight' && g.dir !== 'LEFT') g.dir = 'RIGHT';
    };
    window.addEventListener('keydown', handleKey);

    const interval = setInterval(() => {
      const g = gameRef.current;
      if (!g.running) return;

      const head = [...g.snake[0]] as Pos;
      if (g.dir === 'UP') head[1]--;
      if (g.dir === 'DOWN') head[1]++;
      if (g.dir === 'LEFT') head[0]--;
      if (g.dir === 'RIGHT') head[0]++;

      // Wall collision
      if (head[0] < 0 || head[0] >= GRID || head[1] < 0 || head[1] >= GRID) {
        g.running = false;
        setGameOver(true);
        setScore(s => { const final = s; if (final > highScore) { setHighScore(final); localStorage.setItem('mt_snake_hi', final.toString()); } return final; });
        return;
      }
      // Self collision
      if (g.snake.some(s => s[0] === head[0] && s[1] === head[1])) {
        g.running = false;
        setGameOver(true);
        return;
      }

      g.snake.unshift(head);
      if (head[0] === g.food[0] && head[1] === g.food[1]) {
        g.food = [Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)];
        setScore(s => s + 1);
      } else {
        g.snake.pop();
      }

      // Draw
      ctx.fillStyle = '#0d0c13';
      ctx.fillRect(0, 0, GRID * CELL, GRID * CELL);
      // Grid
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      for (let x = 0; x < GRID; x++) for (let y = 0; y < GRID; y++) ctx.strokeRect(x * CELL, y * CELL, CELL, CELL);
      // Food
      ctx.fillStyle = '#F87171';
      ctx.beginPath();
      ctx.arc(g.food[0] * CELL + CELL / 2, g.food[1] * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      // Snake
      g.snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#4ADE80' : `rgba(74,222,128,${1 - i * 0.04})`;
        ctx.fillRect(s[0] * CELL + 1, s[1] * CELL + 1, CELL - 2, CELL - 2);
      });
    }, 120);

    return () => { clearInterval(interval); window.removeEventListener('keydown', handleKey); };
  }, [highScore]);

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '1rem' }}>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Score</span><div style={{ fontWeight: 800, fontSize: '1.5rem', color: '#4ADE80' }}>{score}</div></div>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Highscore</span><div style={{ fontWeight: 800, fontSize: '1.5rem', color: '#FACC15' }}>{highScore}</div></div>
      </div>
      <canvas ref={canvasRef} width={GRID * CELL} height={GRID * CELL} style={{ borderRadius: 12, border: '2px solid var(--border-2)', display: 'block', margin: '0 auto', maxWidth: '100%' }} />
      {gameOver && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '1rem' }}>
          <p style={{ color: '#F87171', fontWeight: 700, marginBottom: '0.5rem' }}>Game Over! Score: {score}</p>
          <button className="btn-primary" onClick={reset}><RotateCcw size={14} /> Nochmal</button>
        </motion.div>
      )}
      <p style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: '0.75rem' }}>Pfeiltasten zum Steuern</p>
    </div>
  );
};

// ── MEMORY GAME ──
const EMOJIS = ['🚀', '💎', '🔥', '⚡', '🎯', '🧩', '🎨', '🌈'];

const MemoryGame: React.FC = () => {
  const [cards, setCards] = useState<{ emoji: string; flipped: boolean; matched: boolean }[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const init = useCallback(() => {
    const shuffled = [...EMOJIS, ...EMOJIS].sort(() => Math.random() - 0.5).map(emoji => ({ emoji, flipped: false, matched: false }));
    setCards(shuffled);
    setSelected([]);
    setMoves(0);
    setWon(false);
  }, []);

  useEffect(() => { init(); }, [init]);

  const handleClick = (idx: number) => {
    if (selected.length >= 2 || cards[idx].flipped || cards[idx].matched) return;
    const updated = [...cards];
    updated[idx].flipped = true;
    setCards(updated);
    const newSelected = [...selected, idx];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = newSelected;
      if (updated[a].emoji === updated[b].emoji) {
        updated[a].matched = true;
        updated[b].matched = true;
        setCards([...updated]);
        setSelected([]);
        if (updated.every(c => c.matched)) setWon(true);
      } else {
        setTimeout(() => {
          updated[a].flipped = false;
          updated[b].flipped = false;
          setCards([...updated]);
          setSelected([]);
        }, 800);
      }
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center', gap: '2rem' }}>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Züge</span><div style={{ fontWeight: 800, fontSize: '1.5rem' }}>{moves}</div></div>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Paare</span><div style={{ fontWeight: 800, fontSize: '1.5rem', color: '#4ADE80' }}>{cards.filter(c => c.matched).length / 2}/{EMOJIS.length}</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 72px)', gap: '0.5rem', justifyContent: 'center' }}>
        {cards.map((card, i) => (
          <motion.div
            key={i}
            onClick={() => handleClick(i)}
            whileHover={{ scale: card.matched ? 1 : 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              width: 72, height: 72, borderRadius: 12, cursor: card.matched ? 'default' : 'pointer',
              background: card.flipped || card.matched ? 'var(--accent-dim)' : 'var(--bg-raised)',
              border: `2px solid ${card.matched ? 'var(--green)' : card.flipped ? 'var(--accent)' : 'var(--border-2)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: card.flipped || card.matched ? '1.8rem' : '1.2rem',
              transition: 'all 0.3s', opacity: card.matched ? 0.5 : 1,
            }}
          >
            {card.flipped || card.matched ? card.emoji : '?'}
          </motion.div>
        ))}
      </div>

      {won && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ marginTop: '1.5rem' }}>
          <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#4ADE80' }}><Trophy size={18} /> Gewonnen in {moves} Zügen!</p>
          <button className="btn-primary" onClick={init} style={{ marginTop: '0.75rem' }}><RotateCcw size={14} /> Nochmal</button>
        </motion.div>
      )}
    </div>
  );
};

// ── REACTION TIME TEST ──
const ReactionGame: React.FC = () => {
  const [phase, setPhase] = useState<'waiting' | 'ready' | 'go' | 'result' | 'too-early'>('waiting');
  const [time, setTime] = useState(0);
  const [best, setBest] = useState(() => parseInt(localStorage.getItem('mt_reaction_best') || '999'));
  const [times, setTimes] = useState<number[]>([]);
  const timerRef = useRef<any>(null);
  const startRef = useRef(0);

  const start = () => {
    setPhase('ready');
    const delay = 1500 + Math.random() * 3500;
    timerRef.current = setTimeout(() => {
      setPhase('go');
      startRef.current = Date.now();
    }, delay);
  };

  const click = () => {
    if (phase === 'waiting') { start(); return; }
    if (phase === 'ready') {
      clearTimeout(timerRef.current);
      setPhase('too-early');
      return;
    }
    if (phase === 'go') {
      const ms = Date.now() - startRef.current;
      setTime(ms);
      setTimes(prev => [...prev, ms]);
      if (ms < best) { setBest(ms); localStorage.setItem('mt_reaction_best', ms.toString()); }
      setPhase('result');
    }
    if (phase === 'result' || phase === 'too-early') { start(); }
  };

  const avg = times.length ? Math.round(times.reduce((a, b) => a + b) / times.length) : 0;
  const bgColor = phase === 'ready' ? '#F87171' : phase === 'go' ? '#4ADE80' : phase === 'too-early' ? '#FACC15' : 'var(--bg-raised)';

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '1.5rem' }}>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Best</span><div style={{ fontWeight: 800, fontSize: '1.5rem', color: '#4ADE80' }}>{best < 999 ? `${best}ms` : '–'}</div></div>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Durchschnitt</span><div style={{ fontWeight: 800, fontSize: '1.5rem' }}>{avg ? `${avg}ms` : '–'}</div></div>
        <div><span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>Versuche</span><div style={{ fontWeight: 800, fontSize: '1.5rem' }}>{times.length}</div></div>
      </div>

      <motion.div
        onClick={click}
        whileTap={{ scale: 0.98 }}
        style={{
          width: '100%', maxWidth: 500, height: 300, borderRadius: 20, margin: '0 auto',
          background: bgColor, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', transition: 'background 0.15s', userSelect: 'none',
          border: `2px solid ${bgColor === 'var(--bg-raised)' ? 'var(--border-2)' : bgColor}`,
        }}
      >
        {phase === 'waiting' && <>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>⚡</div>
          <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-1)' }}>Klicke zum Starten</div>
        </>}
        {phase === 'ready' && <>
          <div style={{ fontWeight: 700, fontSize: '1.4rem', color: '#fff' }}>Warte...</div>
          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>Klicke wenn es GRÜN wird!</div>
        </>}
        {phase === 'go' && <>
          <div style={{ fontWeight: 800, fontSize: '2rem', color: '#fff' }}>JETZT!</div>
        </>}
        {phase === 'result' && <>
          <div style={{ fontWeight: 800, fontSize: '3rem', color: 'var(--text-1)' }}>{time}ms</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginTop: 4 }}>
            {time < 200 ? '🔥 Wahnsinn!' : time < 300 ? '⚡ Schnell!' : time < 400 ? '👍 Solide' : '🐢 Kann besser'}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 8 }}>Klicke für nächsten Versuch</div>
        </>}
        {phase === 'too-early' && <>
          <div style={{ fontWeight: 700, fontSize: '1.4rem', color: '#000' }}>Zu früh! 😬</div>
          <div style={{ fontSize: '0.85rem', color: 'rgba(0,0,0,0.6)', marginTop: 4 }}>Klicke zum Neustart</div>
        </>}
      </motion.div>
    </div>
  );
};
