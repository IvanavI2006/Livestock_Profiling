import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';
import Toast, { useToast } from '../components/Toast';

const BLANK = { animal_id: '', visit_date: '', veterinarian: '', observation: '', diagnosis: '' };

export default function Health() {
  const [records, setRecords] = useState([]);
  const [pigs, setPigs] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [delTarget, setDelTarget] = useState(null);
  const { toasts, add, remove } = useToast();

  const load = () => api.health.list().then(d => { setRecords(d.records); setPigs(d.pigs); });
  useEffect(() => { load(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const openAdd = () => { setForm({ ...BLANK, animal_id: pigs[0]?.animal_id || '' }); setModal('add'); };
  const openEdit = r => { setForm(r); setModal('edit'); };
  const openDel = r => { setDelTarget(r); setModal('del'); };
  const close = () => setModal(null);

  const submit = async () => {
    try {
      if (modal === 'add') await api.health.add(form);
      if (modal === 'edit') await api.health.update(form);
      await load();
      add(modal === 'add' ? 'Record added' : 'Record updated');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const confirmDel = async () => {
    try {
      await api.health.delete(delTarget.record_id);
      await load();
      add('Record deleted');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const filtered = records.filter(r =>
    r.tag_number.toLowerCase().includes(search.toLowerCase()) ||
    (r.diagnosis || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.veterinarian || '').toLowerCase().includes(search.toLowerCase())
  );



  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Health Records</h2>
        <button className="btn-primary" onClick={openAdd}><i className="ti ti-plus" /> Add Record</button>
      </div>

      <div className="search-bar">
        <i className="ti ti-search" style={{ color: 'var(--text3)' }} />
        <input placeholder="Search by tag, vet, diagnosis…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tag No</th><th>Breed</th><th>Visit Date</th><th>Veterinarian</th><th>Observation</th><th>Diagnosis</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={7} className="empty">No health records found.</td></tr>
              : filtered.map(r => (
                <tr key={r.record_id}>
                  <td>{r.tag_number}</td>
                  <td>{r.breed || '—'}</td>
                  <td>{fmt(r.visit_date)}</td>
                  <td>{r.veterinarian || '—'}</td>
                  <td>{r.observation || '—'}</td>
                  <td>{r.diagnosis || '—'}</td>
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
        <Modal title={modal === 'add' ? 'Add Health Record' : 'Edit Health Record'} onClose={close}>
          <div className="form-grid">
            <div className="form-group">
              <label>Pig *</label>
              <select value={form.animal_id} onChange={set('animal_id')} required>
                <option value="">Select Pig</option>
                {pigs.map(p => <option key={p.animal_id} value={p.animal_id}>{p.tag_number} — {p.breed || 'Unknown Breed'}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Visit Date *</label>
              <input type="date" value={form.visit_date} onChange={set('visit_date')} required />
            </div>
            <div className="form-group">
              <label>Veterinarian</label>
              <input value={form.veterinarian || ''} onChange={set('veterinarian')} />
            </div>
            <div className="form-group">
              <label>Diagnosis</label>
              <input value={form.diagnosis || ''} onChange={set('diagnosis')} />
            </div>
            <div className="form-group span-2">
              <label>Observation</label>
              <input value={form.observation || ''} onChange={set('observation')} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-secondary" onClick={close}>Cancel</button>
            <button className="btn-primary" onClick={submit}>{modal === 'add' ? 'Add Record' : 'Save Changes'}</button>
          </div>
        </Modal>
      )}

      {modal === 'del' && delTarget && (
        <Modal title="Delete Record" size="sm" onClose={close}>
          <div style={{ padding: '16px 20px', fontSize: 13, color: 'var(--text2)' }}>
            Are you sure you want to delete the health record for pig <strong>{delTarget.tag_number}</strong>?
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
