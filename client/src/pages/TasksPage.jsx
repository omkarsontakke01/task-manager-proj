import { useState, useEffect, useCallback } from 'react';
import { taskAPI, projectAPI } from '../api';
import { useToast } from '../context/ToastContext';
import TaskModal from '../components/TaskModal';

export default function TasksPage() {
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, task: null });
  const [filters, setFilters] = useState({ status: '', priority: '', project_id: '', search: '' });
  const [aiLoading, setAiLoading] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.project_id) params.project_id = filters.project_id;
      if (filters.search) params.search = filters.search;
      const res = await taskAPI.getAll(params);
      setTasks(res.data.data.tasks);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    loadTasks();
    projectAPI.getAll().then(r => setProjects(r.data.data.projects)).catch(() => {});
  }, [loadTasks]);

  const handleSave = async (data) => {
    try {
      if (modal.task) {
        await taskAPI.update(modal.task.id, data);
        addToast('Task updated!');
      } else {
        await taskAPI.create(data);
        addToast('Task created!');
      }
      setModal({ open: false, task: null });
      loadTasks();
    } catch (e) {
      addToast(e.response?.data?.message || 'Error saving task', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      addToast('Task deleted');
      loadTasks();
    } catch (e) { addToast('Error deleting task', 'error'); }
  };

  const handleStatusToggle = async (task) => {
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    try {
      await taskAPI.update(task.id, { status: newStatus });
      loadTasks();
    } catch (e) { console.error(e); }
  };

  const handleAiSummary = async (id) => {
    setAiLoading(id);
    try {
      const res = await taskAPI.generateSummary(id);
      addToast('AI summary generated!');
      loadTasks();
    } catch (e) { addToast('Failed to generate summary', 'error'); }
    setAiLoading(null);
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  const isOverdue = (d, s) => d && s !== 'completed' && new Date(d) < new Date();

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        </div>
        <button id="create-task-btn" className="btn btn-primary" onClick={() => setModal({ open: true, task: null })}>+ New Task</button>
      </div>

      <div className="filters-bar">
        <input className="form-input search-input" placeholder="🔍 Search tasks..." value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} />
        <select className="form-select" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">Review</option>
          <option value="completed">Completed</option>
        </select>
        <select className="form-select" value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
          <option value="">All Priority</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select className="form-select" value={filters.project_id} onChange={e => setFilters(f => ({ ...f, project_id: e.target.value }))}>
          <option value="">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <p>No tasks found. Create your first task to get started!</p>
          <button className="btn btn-primary" onClick={() => setModal({ open: true, task: null })}>+ Create Task</button>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map(task => (
            <div key={task.id} className="task-card">
              <button className={`task-checkbox ${task.status === 'completed' ? 'completed' : ''}`} onClick={() => handleStatusToggle(task)}>
                {task.status === 'completed' && '✓'}
              </button>
              <div className="task-info">
                <div className={`task-title ${task.status === 'completed' ? 'completed' : ''}`}>{task.title}</div>
                <div className="task-meta">
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
                  {task.project_name && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '.75rem', color: 'var(--text-muted)' }}>
                      <span className="task-project-dot" style={{ background: task.project_color || '#6366f1' }} />
                      {task.project_name}
                    </span>
                  )}
                  {task.due_date && <span className={`task-due ${isOverdue(task.due_date, task.status) ? 'overdue' : ''}`}>{fmtDate(task.due_date)}</span>}
                </div>
                {task.ai_summary && <div className="ai-summary">{task.ai_summary}</div>}
              </div>
              <div className="task-actions">
                <button className="btn btn-sm ai-btn" onClick={() => handleAiSummary(task.id)} disabled={aiLoading === task.id}>{aiLoading === task.id ? '...' : '🤖 AI'}</button>
                <button className="btn-icon" onClick={() => setModal({ open: true, task })} title="Edit">✏️</button>
                <button className="btn-icon" onClick={() => handleDelete(task.id)} title="Delete" style={{ color: 'var(--danger)' }}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal.open && <TaskModal task={modal.task} projects={projects} onSave={handleSave} onClose={() => setModal({ open: false, task: null })} />}
    </div>
  );
}
