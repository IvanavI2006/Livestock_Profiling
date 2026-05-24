import { useEffect, useState, useMemo } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';
import Toast, { useToast } from '../components/Toast';

const BLANK = { animal_id: '', weighed_date: '', weight_kg: '', notes: '' };

function Sparkline({ data }) {
  if (!data || data.length < 2) return <span style={{ color: 'var(--text3)', fontSize: 11 }}>—</span>;
  const sorted = [...data].sort((a, b) => new Date(a.weighed_date) - new Date(b.weighed_date));
  const weights = sorted.map(d => parseFloat(d.weight_kg));
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const range = max - min || 1;
  const W = 64, H = 24;
  const points = weights.map((w, i) => {
    const x = (i / (weights.length - 1)) * W;
    const y = H - ((w - min) / range) * (H - 4) - 2;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
      <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      {weights.map((_, i) => {
        const x = (i / (weights.length - 1)) * W;
        const y = H - ((weights[i] - min) / range) * (H - 4) - 2;
        return <circle key={i} cx={x} cy={y} r="2" fill="var(--accent)" />;
      })}
    </svg>
  );
}

function TrendBadge({ current, previous }) {
  if (previous == null) return <span style={{ color: 'var(--text3)', fontSize: 11, fontStyle: 'italic' }}>First</span>;
  const diff = parseFloat(current) - parseFloat(previous);
  if (Math.abs(diff) < 0.05) return <span style={{ color: 'var(--text3)', fontSize: 12 }}>→ stable</span>;
  if (diff > 0) return (
    <span style={{ color: 'var(--green)', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
      <i className="ti ti-arrow-up" style={{ fontSize: 13 }} />+{diff.toFixed(1)} kg
    </span>
  );
  return (
    <span style={{ color: 'var(--red)', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
      <i className="ti ti-arrow-down" style={{ fontSize: 13 }} />{diff.toFixed(1)} kg
    </span>
  );
}

export default function WeightLog() {
  const [records, setRecords] = useState([]);
  const [pigs, setPigs] = useState([]);
  const [search, setSearch] = useState('');
  const [filterPig, setFilterPig] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [delTarget, setDelTarget] = useState(null);
  const { toasts, add, remove } = useToast();

  const load = () => api.weightLog.list().then(d => { setRecords(d.records); setPigs(d.pigs); });
  useEffect(() => { load(); }, []);

  const pigHistory = useMemo(() => {
    const map = {};
    records.forEach(r => {
      if (!map[r.animal_id]) map[r.animal_id] = [];
      map[r.animal_id].push(r);
    });
    Object.values(map).forEach(list => list.sort((a, b) => new Date(a.weighed_date) - new Date(b.weighed_date)));
    return map;
  }, [records]);

  const stats = useMemo(() => {
    if (!records.length) return { total: 0, avg: '—', heaviest: null, lightest: null, pigsTracked: 0 };
    const latestPerPig = Object.values(pigHistory).map(list => list[list.length - 1]);
    const weights = latestPerPig.map(r => parseFloat(r.weight_kg));
    const avg = (weights.reduce((a, b) => a + b, 0) / weights.length).toFixed(1);
    const heaviest = latestPerPig.reduce((a, b) => parseFloat(a.weight_kg) > parseFloat(b.weight_kg) ? a : b);
    const lightest = latestPerPig.reduce((a, b) => parseFloat(a.weight_kg) < parseFloat(b.weight_kg) ? a : b);
    return { total: records.length, avg, heaviest, lightest, pigsTracked: latestPerPig.length };
  }, [records, pigHistory]);

  const getPrev = (r) => {
    const history = pigHistory[r.animal_id] || [];
    const idx = history.findIndex(h => h.log_id === r.log_id);
    return idx > 0 ? parseFloat(history[idx - 1].weight_kg) : null;
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const openAdd = () => { setForm({ ...BLANK, animal_id: pigs[0]?.animal_id || '' }); setModal('add'); };
  const openEdit = r => { setForm(r); setModal('edit'); };
  const openDel = r => { setDelTarget(r); setModal('del'); };
  const close = () => setModal(null);

  const submit = async () => {
    try {
      if (modal === 'add') await api.weightLog.add(form);
      if (modal === 'edit') await api.weightLog.update(form);
      await load();
      add(modal === 'add' ? 'Weight entry added' : 'Entry updated');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const confirmDel = async () => {
    try {
      await api.weightLog.delete(delTarget.log_id);
      await load();
      add('Entry deleted');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const filtered = records
    .filter(r => !filterPig || String(r.animal_id) === String(filterPig))
    .filter(r =>
      r.tag_number.toLowerCase().includes(search.toLowerCase()) ||
      (r.breed || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.notes || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => new Date(b.weighed_date) - new Date(a.weighed_date));

  return (
    <>
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-list-numbers" /> Total Entries</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">{stats.pigsTracked} pig{stats.pigsTracked !== 1 ? 's' : ''} tracked</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-scale" /> Avg Weight</div>
          <div className="stat-value c-blue">{stats.avg}</div>
          <div className="stat-sub">kg — latest per pig</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-arrow-up" style={{ color: 'var(--green)' }} /> Heaviest</div>
          <div className="stat-value c-green">{stats.heaviest ? `${stats.heaviest.weight_kg} kg` : '—'}</div>
          <div className="stat-sub">{stats.heaviest ? `Tag ${stats.heaviest.tag_number}` : 'No data'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label"><i className="ti ti-arrow-down" style={{ color: 'var(--amber)' }} /> Lightest</div>
          <div className="stat-value" style={{ color: 'var(--amber)' }}>{stats.lightest ? `${stats.lightest.weight_kg} kg` : '—'}</div>
          <div className="stat-sub">{stats.lightest ? `Tag ${stats.lightest.tag_number}` : 'No data'}</div>
        </div>
      </div>

      <div className="page-header">
        <h2 className="page-title">Weight Log</h2>
        <button className="btn-primary" onClick={openAdd}><i className="ti ti-plus" /> Add Entry</button>
      </div>

      <div className="search-bar" style={{ marginBottom: 14 }}>
        <i className="ti ti-search" style={{ color: 'var(--text3)' }} />
        <input placeholder="Search by tag, breed, notes…" value={search} onChange={e => setSearch(e.target.value)} />
        <select
          value={filterPig}
          onChange={e => setFilterPig(e.target.value)}
          style={{ padding: '8px 10px', border: '1px solid var(--border-md)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text)', background: 'var(--white)', outline: 'none' }}
        >
          <option value="">All Pigs</option>
          {pigs.map(p => <option key={p.animal_id} value={p.animal_id}>{p.tag_number} — {p.breed || 'Unknown'}</option>)}
        </select>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tag No</th>
              <th>Breed</th>
              <th>Weighed Date</th>
              <th>Weight (kg)</th>
              <th>Change</th>
              <th>History</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={8} className="empty">No weight records found.</td></tr>
              : filtered.map(r => (
                <tr key={r.log_id}>
                  <td><strong>{r.tag_number}</strong></td>
                  <td>{r.breed || '—'}</td>
                  <td>{fmt(r.weighed_date)}</td>
                  <td><strong>{r.weight_kg}</strong> kg</td>
                  <td><TrendBadge current={r.weight_kg} previous={getPrev(r)} /></td>
                  <td><Sparkline data={pigHistory[r.animal_id]} /></td>
                  <td style={{ color: 'var(--text2)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.notes || '—'}</td>
                  <td className="actions">
                    <button className="btn-icon" onClick={() => openEdit(r)}><i className="ti ti-pencil" /></button>
                    <button className="btn-icon btn-danger" onClick={() => openDel(r)}><i className="ti ti-trash" /></button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Weight Entry' : 'Edit Weight Entry'} onClose={close}>
          <div className="form-grid">
            <div className="form-group">
              <label>Pig *</label>
              <select value={form.animal_id} onChange={set('animal_id')} required>
                <option value="">Select Pig</option>
                {pigs.map(p => <option key={p.animal_id} value={p.animal_id}>{p.tag_number} — {p.breed || 'Unknown'}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Weighed Date *</label>
              <input type="date" value={form.weighed_date} onChange={set('weighed_date')} required />
            </div>
            <div className="form-group">
              <label>Weight (kg) *</label>
              <input type="number" step="0.1" min="0" value={form.weight_kg} onChange={set('weight_kg')} required />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <input value={form.notes || ''} onChange={set('notes')} placeholder="Optional notes…" />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-secondary" onClick={close}>Cancel</button>
            <button className="btn-primary" onClick={submit}>{modal === 'add' ? 'Add Entry' : 'Save Changes'}</button>
          </div>
        </Modal>
      )}

      {modal === 'del' && delTarget && (
        <Modal title="Delete Entry" size="sm" onClose={close}>
          <div style={{ padding: '16px 20px', fontSize: 13, color: 'var(--text2)' }}>
            Delete the <strong>{delTarget.weight_kg} kg</strong> entry for pig <strong>{delTarget.tag_number}</strong> on {fmt(delTarget.weighed_date)}?
          </div>
          <div className="modal-footer">
            <button className="btn-secondary" onClick={close}>Cancel</button>
            <button className="btn-danger-solid" onClick={confirmDel}>Delete</button>
          </div>
        </Modal>
      )}

      <Toast toasts={toasts} remove={remove} />
    </>
  );
}
