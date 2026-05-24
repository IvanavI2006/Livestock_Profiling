import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';
import Toast, { useToast } from '../components/Toast';

const BLANK = { animal_id: '', weighed_date: '', weight_kg: '', notes: '' };

export default function WeightLog() {
  const [records, setRecords] = useState([]);
  const [pigs, setPigs] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [delTarget, setDelTarget] = useState(null);
  const { toasts, add, remove } = useToast();

  const load = () => api.weightLog.list().then(d => { setRecords(d.records); setPigs(d.pigs); });
  useEffect(() => { load(); }, []);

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
      add(modal === 'add' ? 'Weight log added' : 'Weight log updated');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const confirmDel = async () => {
    try {
      await api.weightLog.delete(delTarget.log_id);
      await load();
      add('Record deleted');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const filtered = records.filter(r =>
    r.tag_number.toLowerCase().includes(search.toLowerCase()) ||
    (r.breed || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Weight Log</h2>
        <button className="btn-primary" onClick={openAdd}><i className="ti ti-plus" /> Add Entry</button>
      </div>

      <div className="search-bar">
        <i className="ti ti-search" style={{ color: 'var(--text3)' }} />
        <input placeholder="Search by tag or breed…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tag No</th><th>Breed</th><th>Weighed Date</th><th>Weight (kg)</th><th>Notes</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={6} className="empty">No weight records found.</td></tr>
              : filtered.map(r => (
                <tr key={r.log_id}>
                  <td>{r.tag_number}</td>
                  <td>{r.breed || '—'}</td>
                  <td>{fmt(r.weighed_date)}</td>
                  <td><strong>{r.weight_kg}</strong> kg</td>
                  <td>{r.notes || '—'}</td>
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
              <input value={form.notes || ''} onChange={set('notes')} />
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
            Delete weight entry for <strong>{delTarget.tag_number}</strong> ({delTarget.weight_kg} kg on {fmt(delTarget.weighed_date)})?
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
