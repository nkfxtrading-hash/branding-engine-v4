import React, { useState, useEffect } from 'react';
import { Plus, Flag, User, Calendar, Tag, GripVertical, Trash2, Kanban } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal } from '../components/ui/Modal';
import { FormGroup } from '../components/ui/FormGroup';
import { getSettings, getTasks, getTasksAsync, createTask, updateTask, deleteTask, logActivity } from '../services/storage';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore } from '../store/useChatStore';
import { TeamTask, TaskStatus } from '../types/branding';

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'backlog', label: 'Backlog', color: '#5A5270' },
  { id: 'in-progress', label: 'In Arbeit', color: '#6F4E7C' },
  { id: 'review', label: 'Review', color: '#FFD580' },
  { id: 'done', label: 'Fertig', color: '#7BCB8B' },
];

const PRIORITY_OPTS = [
  { value: 'low', label: 'Niedrig', color: '#7BCB8B' },
  { value: 'medium', label: 'Mittel', color: '#FFD580' },
  { value: 'high', label: 'Hoch', color: '#FF9B8A' },
];

interface NewTaskForm {
  title: string;
  description: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  project: string;
}

export const TeamBoard: React.FC = () => {
  const settings = getSettings();
  const [tasks, setTasks] = useState<TeamTask[]>(getTasks());
  const [modal, setModal] = useState<{ open: boolean; column: TaskStatus }>({ open: false, column: 'backlog' });
  const [form, setForm] = useState<NewTaskForm>({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '', project: '' });
  const [editTask, setEditTask] = useState<TeamTask | null>(null);
  const [activeMobileCol, setActiveMobileCol] = useState<TaskStatus>('backlog');

  const refresh = () => setTasks(getTasks());

  // Fetch from Supabase on mount
  useEffect(() => {
    getTasksAsync().then(data => { if (data.length) setTasks(data); });
  }, []);

  const { addMessage } = useChatStore();

  const handleCreate = () => {
    if (!form.title.trim()) return;

    let autoAssignee = form.assignee;
    let delegatedChannel = '';
    let delegationMsg = '';
    
    const lowerTitle = form.title.toLowerCase();
    const lowerDesc = form.description.toLowerCase();
    
    if (!autoAssignee) {
      if (lowerTitle.includes('web') || lowerTitle.includes('bug') || lowerDesc.includes('react') || lowerDesc.includes('dev')) {
         autoAssignee = 'Nick';
         delegatedChannel = 'dev';
         delegationMsg = `🚀 *Auto-Delegation:* Neue Aufgabe "${form.title}" wurde automatisch an Development (Nick) zugewiesen.`;
      } else if (lowerTitle.includes('design') || lowerTitle.includes('logo') || lowerTitle.includes('color') || lowerTitle.includes('brand')) {
         autoAssignee = 'Nikita';
         delegatedChannel = 'design';
         delegationMsg = `🎨 *Auto-Delegation:* Neue Aufgabe "${form.title}" wurde an Design (Nikita) delegiert.`;
      } else if (lowerTitle.includes('lead') || lowerTitle.includes('call') || lowerTitle.includes('angebot')) {
         autoAssignee = 'Sarah (Sales)';
         delegatedChannel = 'sales';
         delegationMsg = `📈 *Auto-Delegation:* Neue Aufgabe "${form.title}" wurde an Sales (Sarah) weitergeleitet.`;
      }
    }

    createTask({ title: form.title, description: form.description, assignee: autoAssignee, priority: form.priority, dueDate: form.dueDate, project: form.project, status: modal.column, tags: [] });
    
    if (delegationMsg && delegatedChannel) {
      addMessage({
        channelId: delegatedChannel,
        senderId: 'system',
        senderName: 'OS Auto-Delegation',
        senderAvatar: 'https://ui-avatars.com/api/?name=OS+System&background=8A4FFF&color=fff',
        text: delegationMsg
      });
    }

    setForm({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '', project: '' });
    setModal({ ...modal, open: false });
    refresh();
  };

  const moveTask = (task: TeamTask, newStatus: TaskStatus) => {
    updateTask({ ...task, status: newStatus });
    refresh();
  };

  const removeTask = (id: string) => {
    deleteTask(id);
    refresh();
  };

  const colTasks = (col: TaskStatus) => tasks.filter((t: any) => t.status === col);

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 0px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Projektmanagement</p>
          <h1 className="heading-lg">Team <span className="text-gradient">Board</span></h1>
        </div>
        <button className="btn-primary" onClick={() => setModal({ open: true, column: activeMobileCol })}>
          <Plus size={16} /> Aufgabe erstellen
        </button>
      </div>

      <div className="mobile-column-tabs">
        {COLUMNS.map(col => {
          const count = colTasks(col.id).length;
          const isActive = activeMobileCol === col.id;
          return (
            <button
              key={col.id}
              onClick={() => setActiveMobileCol(col.id)}
              className="glass-panel"
              style={{
                flex: 1, padding: '0.6rem 0.4rem', borderRadius: 10, border: `1px solid ${isActive ? col.color : 'transparent'}`,
                background: isActive ? `${col.color}20` : 'rgba(18,16,27,0.4)', transition: 'all 0.2s', position: 'relative'
              }}
            >
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>{col.label}</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: isActive ? col.color : 'var(--text-primary)' }}>{count}</div>
              {isActive && <motion.div layoutId="mobile-active-dot" style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: '50%', background: col.color }} />}
            </button>
          );
        })}
      </div>

      <div className="team-board-scroll" style={{ flex: 1, overflowX: 'auto', padding: '0 var(--p-page) 2rem', display: 'flex', gap: 'var(--gap-md)', alignItems: 'flex-start' }}>
        {COLUMNS.map(col => {
          const colItems = colTasks(col.id);
          const isHiddenOnMobile = activeMobileCol !== col.id;
          return (
            <div key={col.id} className={`team-column ${isHiddenOnMobile ? 'hidden-mobile-col' : ''}`}>
              {/* Column header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', padding: '0 0.25rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: col.color, flexShrink: 0, boxShadow: `0 0 8px ${col.color}80` }} />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', flex: 1 }}>{col.label}</span>
                <span style={{ fontSize: '0.72rem', background: 'rgba(179,168,201,0.1)', padding: '0.1rem 0.5rem', borderRadius: 4, color: 'var(--text-secondary)' }}>
                  {colItems.length}
                </span>
                <button
                  className="btn-ghost"
                  style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                  onClick={() => setModal({ open: true, column: col.id })}
                >
                  <Plus size={12} />
                </button>
              </div>

              {/* Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', minHeight: 100 }}>
                <AnimatePresence mode="popLayout">
                  {colItems.map((task: TeamTask) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="glass-panel"
                      style={{ padding: 'var(--p-panel)', cursor: 'pointer', position: 'relative' }}
                      whileHover={{ y: -2, borderColor: 'rgba(111,78,124,0.3)' }}
                      onClick={() => setEditTask(task)}
                    >
                      {/* Priority stripe */}
                      <div style={{
                        position: 'absolute', left: 0, top: '20%', bottom: '20%', width: 3,
                        borderRadius: '0 2px 2px 0',
                        background: PRIORITY_OPTS.find(p => p.value === task.priority)?.color || '#7BCB8B'
                      }} />

                      <div style={{ paddingLeft: '0.5rem' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.4rem', lineHeight: 1.3 }}>{task.title}</div>

                        {task.description && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {task.description}
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {task.project && (
                            <span style={{ fontSize: '0.65rem', color: 'var(--lilac-300)', background: 'rgba(111,78,124,0.15)', padding: '0.1rem 0.4rem', borderRadius: 4 }}>
                              {task.project}
                            </span>
                          )}
                          {task.assignee && (
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 2 }}>
                              <User size={9} /> {task.assignee}
                            </span>
                          )}
                          {task.dueDate && (
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 2, marginLeft: 'auto' }}>
                              <Calendar size={9} /> {new Date(task.dueDate).toLocaleDateString('de-DE', { day:'2-digit', month:'short' })}
                            </span>
                          )}
                        </div>

                        {/* Move buttons */}
                        <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.6rem' }}>
                          {COLUMNS.filter(c => c.id !== col.id).map(c => (
                            <button
                              key={c.id}
                              className="btn-move-task"
                              style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', borderRadius: 4, border: `1px solid ${c.color}40`, color: c.color, background: `${c.color}10`, cursor: 'pointer', lineHeight: 1 }}
                              onClick={(e) => { e.stopPropagation(); moveTask(task, c.id); }}
                            >
                              <span className="btn-text">→ {c.label}</span>
                              <span className="btn-icon">→</span>
                            </button>
                          ))}
                          <button
                            style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', borderRadius: 4, border: '1px solid #ff4d4d40', color: '#ff4d4d', background: '#ff4d4d10', cursor: 'pointer', marginLeft: 'auto', lineHeight: 1 }}
                            onClick={(e) => { e.stopPropagation(); removeTask(task.id); }}
                          >
                            <Trash2 size={9} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {colItems.length === 0 && (
                  <div
                    style={{ border: '1px dashed rgba(179,168,201,0.1)', borderRadius: 12, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer' }}
                    onClick={() => setModal({ open: true, column: col.id })}
                  >
                    + Aufgabe hinzufügen
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ ...modal, open: false })}
        title="Neue Aufgabe"
        icon={Kanban}
      >
        <FormGroup label="Titel*">
          <input className="form-input" placeholder="Was muss erledigt werden?" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
        </FormGroup>
        <FormGroup label="Beschreibung">
          <textarea className="form-textarea" rows={2} placeholder="Details..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </FormGroup>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <FormGroup label="Zuweisen an">
            <select className="form-select" value={form.assignee} onChange={(e: any) => setForm({ ...form, assignee: e.target.value })}>
              <option value="">Niemand</option>
              {settings.teamMembers.map((m: any) => <option key={m} value={m}>{m}</option>)}
            </select>
          </FormGroup>
          <FormGroup label="Priorität">
            <select className="form-select" value={form.priority} onChange={(e: any) => setForm({ ...form, priority: e.target.value as any })}>
              {PRIORITY_OPTS.map((p: any) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </FormGroup>
          <FormGroup label="Projekt">
            <select className="form-select" value={form.project} onChange={(e: any) => setForm({ ...form, project: e.target.value })}>
              <option value="">Kein Projekt</option>
              {settings.projects.map((p: any) => <option key={p} value={p}>{p}</option>)}
            </select>
          </FormGroup>
          <FormGroup label="Deadline">
            <input className="form-input" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
          </FormGroup>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button className="btn-secondary" onClick={() => setModal({ ...modal, open: false })}>Abbrechen</button>
          <button className="btn-primary" onClick={handleCreate} disabled={!form.title.trim()}>Erstellen</button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editTask}
        onClose={() => setEditTask(null)}
        title="Aufgabe bearbeiten"
        icon={Tag}
      >
        {editTask && (
          <>
            <FormGroup label="Titel*">
              <input className="form-input" value={editTask.title} onChange={e => setEditTask({ ...editTask, title: e.target.value })} />
            </FormGroup>
            <FormGroup label="Beschreibung">
              <textarea className="form-textarea" rows={3} value={editTask.description} onChange={e => setEditTask({ ...editTask, description: e.target.value })} />
            </FormGroup>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <FormGroup label="Priorität">
                <select className="form-select" value={editTask.priority} onChange={e => setEditTask({ ...editTask, priority: e.target.value as any })}>
                  {PRIORITY_OPTS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </FormGroup>
              <FormGroup label="Status">
                <select className="form-select" value={editTask.status} onChange={e => setEditTask({ ...editTask, status: e.target.value as any })}>
                  {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </FormGroup>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <button className="btn-secondary" onClick={() => setEditTask(null)}>Abbrechen</button>
              <button className="btn-primary" onClick={() => { updateTask(editTask); setEditTask(null); refresh(); }}>Speichern</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};


