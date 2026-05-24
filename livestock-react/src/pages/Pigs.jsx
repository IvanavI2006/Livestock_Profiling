import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Toast, { useToast } from '../components/Toast';

const BLANK = { tag_number: '', breed: '', gender: 'Boar', date_of_birth: '', status: 'Healthy' };
const GENDERS = [{ value: 'Boar', label: 'Boar (Male)' }, { value: 'Sow', label: 'Sow (Female)' }];
const STATUSES = ['Healthy', 'Sick', 'Quarantined', 'Sold', 'Deceased'];

export default function Pigs() {
  const [pigs, setPigs] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [delTarget, setDelTarget] = useState(null);
  const { toasts, add, remove } = useToast();

  const load = () => api.pigs.list().then(setPigs);
  useEffect(() => { load(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const openAdd = () => { setForm(BLANK); setModal('add'); };
  const openEdit = p => { setForm(p); setModal('edit'); };
  const openDel = p => { setDelTarget(p); setModal('del'); };
  const close = () => setModal(null);

  const submit = async () => {
    try {
      if (modal === 'add') await api.pigs.add(form);
      if (modal === 'edit') await api.pigs.update(form);
      await load();
      add(modal === 'add' ? 'Pig added' : 'Pig updated');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const confirmDel = async () => {
    try {
      await api.pigs.delete(delTarget.animal_id);
      await load();
      add('Pig deleted');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const filtered = pigs.filter(p =>
    p.tag_number.toLowerCase().includes(search.toLowerCase()) ||
    (p.breed || '').toLowerCase().includes(search.toLowerCase())
  );

  const fmt = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Pigs</h2>
        <button className="btn-primary" onClick={openAdd}><i className="ti ti-plus" /> Add Pig</button>
      </div>

      <div className="search-bar">
        <i className="ti ti-search" style={{ color: 'var(--text3)' }} />
        <input placeholder="Search by tag or breed…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tag No</th><th>Breed</th><th>Gender</th><th>Date of Birth</th><th>Latest Weight</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={7} className="empty">No pigs recorded yet.</td></tr>
              : filtered.map(p => (
                <tr key={p.animal_id}>
                  <td>{p.tag_number}</td>
                  <td>{p.breed || '—'}</td>
                  <td>{p.gender === 'Boar' ? 'Boar (Male)' : 'Sow (Female)'}</td>
                  <td>{fmt(p.date_of_birth)}</td>
                  <td>{p.latest_weight ? `${p.latest_weight} kg` : '—'}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className="actions">
                    <button className="btn-icon" onClick={() => openEdit(p)}><i className="ti ti-pencil" /></button>
                    <button className="btn-icon btn-danger" onClick={() => openDel(p)}><i className="ti ti-trash" /></button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add New Pig' : 'Edit Pig'} onClose={close}>
          <div className="form-grid">
            <div className="form-group">
              <label>Tag Number *</label>
              <input value={form.tag_number} onChange={set('tag_number')} required />
            </div>
            <div className="form-group">
              <label>Breed</label>
              <input value={form.breed || ''} onChange={set('breed')} />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              <select value={form.gender} onChange={set('gender')}>
                {GENDERS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input type="date" value={form.date_of_birth || ''} onChange={set('date_of_birth')} />
            </div>
            <div className="form-group span-2">
              <label>Status</label>
              <select value={form.status} onChange={set('status')}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-secondary" onClick={close}>Cancel</button>
            <button className="btn-primary" onClick={submit}>{modal === 'add' ? 'Add Pig' : 'Save Changes'}</button>
          </div>
        </Modal>
      )}

      {modal === 'del' && delTarget && (
        <Modal title="Delete Pig" size="sm" onClose={close}>
          <div style={{ padding: '16px 20px', fontSize: 13, color: 'var(--text2)' }}>
            Are you sure you want to delete pig <strong>{delTarget.tag_number}</strong>? This will also delete all related records.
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
