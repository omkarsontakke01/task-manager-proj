import { useState, useEffect } from 'react';
import { projectAPI } from '../api';
import { useToast } from '../context/ToastContext';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#22c55e', '#06b6d4', '#3b82f6'];

export default function ProjectsPage() {
  const { addToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });

  const load = async () => {
    try {
      const res = await projectAPI.getAll();
      setProjects(res.data.data.projects);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setForm({ name: '', description: '', color: '#6366f1' }); setEditProject(null); setShowForm(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editProject) {
        await projectAPI.update(editProject.id, form);
        addToast('Project updated!');
      } else {
        await projectAPI.create(form);
        addToast('Project created!');
      }
      resetForm();
      load();
    } catch (e) { addToast(e.response?.data?.message || 'Error', 'error'); }
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, description: p.description || '', color: p.color || '#6366f1' });
    setEditProject(p);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and unlink its tasks?')) return;
    try {
      await projectAPI.delete(id);
      addToast('Project deleted');
      load();
    } catch (e) { addToast('Error deleting project', 'error'); }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>+ New Project</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editProject ? 'Edit Project' : 'New Project'}</h2>
              <button className="btn-icon" onClick={resetForm}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Project name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What's this project about?" />
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {COLORS.map(c => (
                      <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                        style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: form.color === c ? '3px solid #fff' : '3px solid transparent', cursor: 'pointer', transition: 'all .2s' }} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editProject ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="empty-state">
          <p>No projects yet. Create one to organize your tasks!</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Create Project</button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => {
            const pct = p.task_count > 0 ? Math.round((p.completed_count / p.task_count) * 100) : 0;
            return (
              <div key={p.id} className="card project-card" style={{ borderTop: `3px solid ${p.color || '#6366f1'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{p.name}</h3>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button className="btn-icon" onClick={() => handleEdit(p)}>✏️</button>
                    <button className="btn-icon" onClick={() => handleDelete(p.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                  </div>
                </div>
                {p.description && <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.5 }}>{p.description}</p>}
                <div style={{ fontSize: '.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>{p.task_count} tasks · {p.completed_count} done</div>
                <div className="project-progress">
                  <div className="project-progress-bar" style={{ width: `${pct}%`, background: p.color || '#6366f1' }} />
                </div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>{pct}%</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
