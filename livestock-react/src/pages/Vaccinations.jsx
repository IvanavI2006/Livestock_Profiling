import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';
import Toast, { useToast } from '../components/Toast';

const BLANK = { animal_id: '', vaccine_name: '', date_administered: '', dosage: '', next_due_date: '', batch_number: '', administered_by: '' };

export default function Vaccinations() {
  const [records, setRecords] = useState([]);
  const [pigs, setPigs] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [delTarget, setDelTarget] = useState(null);
  const { toasts, add, remove } = useToast();

  const load = () => api.vaccinations.list().then(d => { setRecords(d.records); setPigs(d.pigs); });
  useEffect(() => { load(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const openAdd = () => { setForm({ ...BLANK, animal_id: pigs[0]?.animal_id || '' }); setModal('add'); };
  const openEdit = r => { setForm(r); setModal('edit'); };
  const openDel = r => { setDelTarget(r); setModal('del'); };
  const close = () => setModal(null);

  const submit = async () => {
    try {
      if (modal === 'add') await api.vaccinations.add(form);
      if (modal === 'edit') await api.vaccinations.update(form);
      await load();
      add(modal === 'add' ? 'Vaccination added' : 'Vaccination updated');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const confirmDel = async () => {
    try {
      await api.vaccinations.delete(delTarget.vaccination_id);
      await load();
      add('Record deleted');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const dueBadge = d => {
    if (!d) return null;
    const today = new Date(); today.setHours(0,0,0,0);
    const due = new Date(d);
    if (due < today) return <span className="badge badge-due">Overdue</span>;
    const days = Math.round((due - today) / 86400000);
    if (days <= 7) return <span className="badge badge-soon">In {days}d</span>;
    return <span className="badge badge-ok">In {days}d</span>;
  };

  const filtered = records.filter(r =>
    r.tag_number.toLowerCase().includes(search.toLowerCase()) ||
    r.vaccine_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Vaccinations</h2>
        <button className="btn-primary" onClick={openAdd}><i className="ti ti-plus" /> Add Vaccination</button>
      </div>

      <div className="search-bar">
        <i className="ti ti-search" style={{ color: 'var(--text3)' }} />
        <input placeholder="Search by tag or vaccine…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tag No</th><th>Vaccine</th><th>Administered</th><th>Dosage</th><th>Next Due</th><th>Given By</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={7} className="empty">No vaccination records found.</td></tr>
              : filtered.map(r => (
                <tr key={r.vaccination_id}>
                  <td>{r.tag_number}</td>
                  <td>{r.vaccine_name}</td>
                  <td>{fmt(r.date_administered)}</td>
                  <td>{r.dosage || '—'}</td>
                  <td>{r.next_due_date ? <>{fmt(r.next_due_date)} {dueBadge(r.next_due_date)}</> : '—'}</td>
                  <td>{r.administered_by || '—'}</td>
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
        <Modal title={modal === 'add' ? 'Add Vaccination' : 'Edit Vaccination'} onClose={close}>
          <div className="form-grid">
            <div className="form-group">
              <label>Pig *</label>
              <select value={form.animal_id} onChange={set('animal_id')} required>
                <option value="">Select Pig</option>
                {pigs.map(p => <option key={p.animal_id} value={p.animal_id}>{p.tag_number} — {p.breed || 'Unknown'}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Vaccine Name *</label>
              <input value={form.vaccine_name} onChange={set('vaccine_name')} required />
            </div>
            <div className="form-group">
              <label>Date Administered *</label>
              <input type="date" value={form.date_administered} onChange={set('date_administered')} required />
            </div>
            <div className="form-group">
              <label>Dosage</label>
              <input value={form.dosage || ''} onChange={set('dosage')} />
            </div>
            <div className="form-group">
              <label>Next Due Date</label>
              <input type="date" value={form.next_due_date || ''} onChange={set('next_due_date')} />
            </div>
            <div className="form-group">
              <label>Administered By</label>
              <input value={form.administered_by || ''} onChange={set('administered_by')} />
            </div>
            <div className="form-group span-2">
              <label>Batch Number</label>
              <input value={form.batch_number || ''} onChange={set('batch_number')} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-secondary" onClick={close}>Cancel</button>
            <button className="btn-primary" onClick={submit}>{modal === 'add' ? 'Add Vaccination' : 'Save Changes'}</button>
          </div>
        </Modal>
      )}

      {modal === 'del' && delTarget && (
        <Modal title="Delete Record" size="sm" onClose={close}>
          <div style={{ padding: '16px 20px', fontSize: 13, color: 'var(--text2)' }}>
            Delete vaccination record for <strong>{delTarget.tag_number}</strong> ({delTarget.vaccine_name})?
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
