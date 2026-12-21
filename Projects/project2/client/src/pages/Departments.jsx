import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

const empty = { name: '', description: '', manager: '' };

export default function Departments() {
  const isAdmin = useAuth().user.role === 'Admin';
  const [deps, setDeps] = useState([]);
  const [emps, setEmps] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState(null); // { dep, employees }
  const [error, setError] = useState('');

  const load = () => api.get('/departments').then((r) => setDeps(r.data));
  useEffect(() => { load(); if (isAdmin) api.get('/employees').then((r) => setEmps(r.data)); }, []);

  const save = async (e) => {
    e.preventDefault(); setError('');
    try {
      editId ? await api.put(`/departments/${editId}`, form) : await api.post('/departments', form);
      setForm(empty); setEditId(null); load();
    } catch (err) { setError(errMsg(err)); }
  };
  const edit = (d) => { setEditId(d._id); setForm({ name: d.name, description: d.description || '', manager: d.manager?._id || '' }); };
  const remove = async (d) => {
    if (!window.confirm(`Delete ${d.name}?`)) return;
    try { await api.delete(`/departments/${d._id}`); load(); } catch (err) { setError(errMsg(err)); }
  };
  const show = async (d) => setView({ dep: d, employees: (await api.get(`/departments/${d._id}/employees`)).data });

  return (
    <>
      <h3 className="mb-3">Departments</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3">
        {isAdmin && (
          <div className="col-lg-4"><form className="panel" onSubmit={save}>
            <h6>{editId ? 'Edit department' : 'New department'}</h6>
            <div className="mb-2"><label className="form-label">Name</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="mb-2"><label className="form-label">Description</label>
              <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="mb-3"><label className="form-label">Manager</label>
              <select className="form-select" value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })}>
                <option value="">No manager</option>{emps.map((m) => <option key={m._id} value={m._id}>{m.name} ({m.employeeId})</option>)}</select></div>
            <button className="btn btn-primary me-2">Save department</button>
            {editId && <button type="button" className="btn btn-light" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
          </form></div>
        )}
        <div className={isAdmin ? 'col-lg-8' : 'col-12'}><div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Name</th><th>Manager</th><th>Employees</th><th></th></tr></thead>
            <tbody>{deps.map((d) => (
              <tr key={d._id}><td>{d.name}<div className="small text-muted">{d.description}</div></td>
                <td>{d.manager?.name || '-'}</td><td>{d.employeeCount}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => show(d)}>View employees</button>
                  {isAdmin && <><button className="btn btn-sm btn-outline-secondary me-1" onClick={() => edit(d)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(d)}>Delete</button></>}
                </td></tr>))}
              {!deps.length && <tr><td colSpan="4" className="text-center text-muted py-4">No departments yet.</td></tr>}</tbody>
          </table></div></div>
      </div>

      {view && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,.45)' }}><div className="modal-dialog"><div className="modal-content">
          <div className="modal-header"><h5 className="modal-title">{view.dep.name} — employees</h5>
            <button className="btn-close" onClick={() => setView(null)} /></div>
          <div className="modal-body">
            {view.employees.length ? <ul className="list-group">{view.employees.map((e) => (
              <li key={e._id} className="list-group-item d-flex justify-content-between">{e.name}<span className="text-muted">{e.designation || e.employeeId}</span></li>))}</ul>
              : <p className="text-muted mb-0">No employees in this department.</p>}
          </div></div></div></div>
      )}
    </>
  );
}
