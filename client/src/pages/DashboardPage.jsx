import { useState, useEffect } from 'react';
import { dashboardAPI } from '../api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, a] = await Promise.all([dashboardAPI.getStats(), dashboardAPI.getActivity(15)]);
        setStats(s.data.data.stats);
        setActivity(a.data.data.activity);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="spinner" />;

  const statCards = [
    { label: 'Total Tasks', value: stats?.total || 0 },
    { label: 'To Do', value: stats?.todo || 0 },
    { label: 'In Progress', value: stats?.in_progress || 0 },
    { label: 'Completed', value: stats?.completed || 0 },
    { label: 'In Review', value: stats?.review || 0 },
    { label: 'Overdue', value: stats?.overdue || 0 },
    { label: 'Urgent', value: stats?.urgent || 0 },
    { label: 'High Priority', value: stats?.high_priority || 0 },
  ];

  const fmtTime = (d) => {
    const diff = (Date.now() - new Date(d)) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
    return `${Math.floor(diff/86400)}d ago`;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your tasks and activity</p>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div key={i} className="card stat-card">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '24px' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Recent Activity</h2>
        {activity.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem' }}>No recent activity yet. Start creating tasks!</p>
        ) : (
          activity.map(a => (
            <div key={a.id} className="activity-item">
              <div className="activity-dot" />
              <div>
                <div className="activity-text">{a.details || a.action}</div>
                <div className="activity-time">{fmtTime(a.created_at)}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
