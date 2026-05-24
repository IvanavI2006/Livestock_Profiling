import { useEffect, useState } from 'react';
import { api } from '../api/client';

const STATUS_DOT = { Healthy: 'd-green', Sick: 'd-red', Quarantined: 'd-amber', Sold: 'd-blue', Deceased: 'd-red' };

function vaccineBadge(nextDue) {
  const today = new Date(); today.setHours(0,0,0,0);
  const due = new Date(nextDue);
  if (due < today) return { cls: 'badge-due', label: 'Overdue' };
  const days = Math.round((due - today) / 86400000);
  if (days === 0) return { cls: 'badge-soon', label: 'Today' };
  if (days <= 7)  return { cls: 'badge-soon', label: `In ${days} days` };
  return { cls: 'badge-ok', label: `In ${days} days` };
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => { api.dashboard().then(setData); }, []);

  if (!data) return <div className="empty">Loading…</div>;

  const { stats, vaccinations, statuses } = data;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-pig" /> Total Pigs</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">All statuses</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-circle-check" /> Healthy</div>
          <div className="stat-value c-green">{stats.healthy}</div>
          <div className="stat-sub">{stats.total > 0 ? Math.round(stats.healthy / stats.total * 100) : 0}% of herd</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-alert-circle" /> Sick / Quarantined</div>
          <div className="stat-value c-red">{stats.sick}</div>
          <div className="stat-sub">Needs attention</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-vaccine" /> Upcoming Vaccines</div>
          <div className="stat-value c-blue">{stats.upcoming}</div>
          <div className="stat-sub">{stats.overdue} overdue</div>
        </div>
      </div>

      <div className="bottom-grid">
        <div className="panel">
          <div className="panel-title"><i className="ti ti-calendar-due" /> Upcoming Vaccinations</div>
          {vaccinations.length === 0
            ? <div className="empty">No upcoming vaccinations</div>
            : vaccinations.map(v => {
                const b = vaccineBadge(v.next_due_date);
                return (
                  <div className="vacc-item" key={v.vaccination_id}>
                    <div>
                      <div className="vacc-pig">{v.tag_number}</div>
                      <div className="vacc-sub">{v.vaccine_name}</div>
                    </div>
                    <span className={`badge ${b.cls}`}>{b.label}</span>
                  </div>
                );
              })
          }
        </div>

        <div className="panel">
          <div className="panel-title"><i className="ti ti-chart-bar" /> Herd Status</div>
          {statuses.length === 0
            ? <div className="empty">No pig data yet</div>
            : statuses.map(s => {
                const pct = stats.total > 0 ? Math.round(s.count / stats.total * 100) : 0;
                return (
                  <div className="activity-item" key={s.status}>
                    <div className={`dot ${STATUS_DOT[s.status] ?? 'd-blue'}`} />
                    <div className="activity-text">{s.status}</div>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>
                      {s.count} <span style={{ color: 'var(--text3)', fontWeight: 400 }}>({pct}%)</span>
                    </div>
                  </div>
                );
              })
          }
        </div>
      </div>
    </>
  );
}
