import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';
import Toast, { useToast } from '../components/Toast';

const BLANK = { animal_id: '', sire_id: '', mating_date: '', expected_farrowing_date: '', actual_farrowing_date: '', total_piglets_born: 0, piglets_alive: 0, piglets_weaned: 0, notes: '' };

export default function Breeding() {
  const [records, setRecords] = useState([]);
  const [pigs, setPigs] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [delTarget, setDelTarget] = useState(null);
  const { toasts, add, remove } = useToast();

  const load = () => api.breeding.list().then(d => { setRecords(d.records); setPigs(d.pigs); });
  useEffect(() => { load(); }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const openAdd = () => { setForm({ ...BLANK, animal_id: pigs[0]?.animal_id || '' }); setModal('add'); };
  const openEdit = r => { setForm(r); setModal('edit'); };
  const openDel = r => { setDelTarget(r); setModal('del'); };
  const close = () => setModal(null);

  const submit = async () => {
    try {
      if (modal === 'add') await api.breeding.add(form);
      if (modal === 'edit') await api.breeding.update(form);
      await load();
      add(modal === 'add' ? 'Breeding record added' : 'Record updated');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const confirmDel = async () => {
    try {
      await api.breeding.delete(delTarget.breeding_id);
      await load();
      add('Record deleted');
      close();
    } catch { add('Something went wrong', 'error'); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const filtered = records.filter(r =>
    (r.dam_tag || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.sire_tag || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Breeding</h2>
        <button className="btn-primary" onClick={openAdd}><i className="ti ti-plus" /> Add Record</button>
      </div>

      <div className="search-bar">
        <i className="ti ti-search" style={{ color: 'var(--text3)' }} />
        <input placeholder="Search by dam or sire tag…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Dam (Sow)</th><th>Sire (Boar)</th><th>Mating Date</th><th>Expected Farrowing</th><th>Actual Farrowing</th><th>Piglets Born</th><th>Alive</th><th>Weaned</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={9} className="empty">No breeding records found.</td></tr>
              : filtered.map(r => (
                <tr key={r.breeding_id}>
                  <td>{r.dam_tag}</td>
                  <td>{r.sire_tag || '—'}</td>
                  <td>{fmt(r.mating_date)}</td>
                  <td>{fmt(r.expected_farrowing_date)}</td>
                  <td>{fmt(r.actual_farrowing_date)}</td>
                  <td>{r.total_piglets_born}</td>
                  <td>{r.piglets_alive}</td>
                  <td>{r.piglets_weaned}</td>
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
        <Modal title={modal === 'add' ? 'Add Breeding Record' : 'Edit Breeding Record'} onClose={close}>
          <div className="form-grid">
            <div className="form-group">
              <label>Dam (Sow) *</label>
              <select value={form.animal_id} onChange={set('animal_id')} required>
                <option value="">Select Dam</option>
                {pigs.filter(p => p.gender === 'Sow' || p.gender === 'Gilt').map(p => <option key={p.animal_id} value={p.animal_id}>{p.tag_number}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Sire (Boar)</label>
              <select value={form.sire_id || ''} onChange={set('sire_id')}>
                <option value="">Select Sire</option>
                {pigs.filter(p => p.gender === 'Boar').map(p => <option key={p.animal_id} value={p.animal_id}>{p.tag_number}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Mating Date *</label>
              <input type="date" value={form.mating_date} onChange={set('mating_date')} required />
            </div>
            <div className="form-group">
              <label>Expected Farrowing</label>
              <input type="date" value={form.expected_farrowing_date || ''} onChange={set('expected_farrowing_date')} />
            </div>
            <div className="form-group">
              <label>Actual Farrowing</label>
              <input type="date" value={form.actual_farrowing_date || ''} onChange={set('actual_farrowing_date')} />
            </div>
            <div className="form-group">
              <label>Total Piglets Born</label>
              <input type="number" min="0" value={form.total_piglets_born} onChange={set('total_piglets_born')} />
            </div>
            <div className="form-group">
              <label>Piglets Alive</label>
              <input type="number" min="0" value={form.piglets_alive} onChange={set('piglets_alive')} />
            </div>
            <div className="form-group">
              <label>Piglets Weaned</label>
              <input type="number" min="0" value={form.piglets_weaned} onChange={set('piglets_weaned')} />
            </div>
            <div className="form-group span-2">
              <label>Notes</label>
              <input value={form.notes || ''} onChange={set('notes')} />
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
            Delete breeding record for dam <strong>{delTarget.dam_tag}</strong>?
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
