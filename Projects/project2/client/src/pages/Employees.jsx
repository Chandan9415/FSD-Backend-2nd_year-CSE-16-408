import { useEffect, useState } from 'react';
import api, { errMsg, fmtDate, money } from '../api';
import { useAuth } from '../AuthContext';

const empty = { name: '', email: '', phone: '', department: '', designation: '', joiningDate: '', salary: '', status: 'Active', role: 'Employee', password: '' };

export default function Employees() {
  const { user } = useAuth();
  const isAdmin = user.role === 'Admin';
  const [list, setList] = useState([]);
  const [deps, setDeps] = useState([]);
  const [filters, setFilters] = useState({ q: '', department: '', status: '' });
  const [form, setForm] = useState(null); // null = modal closed
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/employees', { params: filters }).then((r) => setList(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, [filters]);
  useEffect(() => { api.get('/departments').then((r) => setDeps(r.data)); }, []);

  const openNew = () => { setEditId(null); setForm(empty); setError(''); };
  const openEdit = (e) => {
    setEditId(e._id); setError('');
    setForm({ ...empty, ...e, department: e.department?._id || '', role: e.user?.role || 'Employee',
      joiningDate: e.joiningDate?.slice(0, 10) || '', phone: e.phone || '', password: '' });
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setError('');
    try {
      editId ? await api.put(`/employees/${editId}`, form) : await api.post('/employees', form);
      setForm(null); load();
    } catch (err) { setError(errMsg(err)); }
  };
  const remove = async (e) => {
    if (!window.confirm(`Delete ${e.name}? Their attendance, leave and payroll records will be deleted too.`)) return;
    try { await api.delete(`/employees/${e._id}`); load(); } catch (err) { setError(errMsg(err)); }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Employees</h3>
        {isAdmin && <button className="btn btn-primary" onClick={openNew}>Add employee</button>}
      </div>
      {error && !form && <div className="alert alert-danger">{error}</div>}

      <div className="row g-2 mb-3">
        <div className="col-md-5"><input className="form-control" placeholder="Search name, email or ID" value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })} /></div>
        <div className="col-md-4"><select className="form-select" value={filters.department}
          onChange={(e) => setFilters({ ...filters, department: e.target.value })}>
          <option value="">All departments</option>{deps.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</select></div>
        <div className="col-md-3"><select className="form-select" value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">Any status</option><option>Active</option><option>Inactive</option></select></div>
      </div>

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Joined</th><th>Salary</th><th>Status</th>{isAdmin && <th></th>}</tr></thead>
          <tbody>
            {list.map((e) => (
              <tr key={e._id}>
                <td>{e.employeeId}</td>
                <td>{e.name}<div className="small text-muted">{e.email}</div></td>
                <td>{e.department?.name || '-'}</td><td>{e.designation || '-'}</td><td>{fmtDate(e.joiningDate)}</td>
                <td>{isAdmin ? money(e.salary) : '-'}</td>
                <td><span className={`badge ${e.status === 'Active' ? 'text-bg-success' : 'text-bg-secondary'}`}>{e.status}</span></td>
                {isAdmin && <td className="text-end text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => openEdit(e)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(e)}>Delete</button></td>}
              </tr>
            ))}
            {!list.length && <tr><td colSpan="8" className="text-center text-muted py-4">No employees match these filters.</td></tr>}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,.45)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable"><form className="modal-content" onSubmit={save}>
            <div className="modal-header"><h5 className="modal-title">{editId ? 'Edit employee' : 'Add employee'}</h5>
              <button type="button" className="btn-close" onClick={() => setForm(null)} /></div>
            <div className="modal-body"><div className="row g-3">
              {error && <div className="col-12"><div className="alert alert-danger mb-0">{error}</div></div>}
              <div className="col-md-6"><label className="form-label">Name</label><input className="form-control" value={form.name} onChange={set('name')} required /></div>
              <div className="col-md-6"><label className="form-label">Email</label><input type="email" className="form-control" value={form.email} onChange={set('email')} required /></div>
              <div className="col-md-6"><label className="form-label">Phone (10 digits)</label><input className="form-control" value={form.phone} onChange={set('phone')} /></div>
              <div className="col-md-6"><label className="form-label">Designation</label><input className="form-control" value={form.designation} onChange={set('designation')} /></div>
              <div className="col-md-6"><label className="form-label">Department</label><select className="form-select" value={form.department} onChange={set('department')}>
                <option value="">None</option>{deps.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</select></div>
              <div className="col-md-6"><label className="form-label">Joining date</label><input type="date" className="form-control" value={form.joiningDate} onChange={set('joiningDate')} /></div>
              <div className="col-md-6"><label className="form-label">Monthly salary (₹)</label><input type="number" min="0" className="form-control" value={form.salary} onChange={set('salary')} /></div>
              <div className="col-md-6"><label className="form-label">Role</label><select className="form-select" value={form.role} onChange={set('role')}>
                <option>Employee</option><option>Manager</option><option>Admin</option></select></div>
              {editId && <div className="col-md-6"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={set('status')}>
                <option>Active</option><option>Inactive</option></select></div>}
              <div className="col-md-6"><label className="form-label">{editId ? 'New password (leave blank to keep)' : 'Password (default: Welcome@123)'}</label>
                <input type="password" minLength={6} className="form-control" value={form.password} onChange={set('password')} /></div>
            </div></div>
            <div className="modal-footer"><button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn btn-primary">Save employee</button></div>
          </form></div>
        </div>
      )}
    </>
  );
}
