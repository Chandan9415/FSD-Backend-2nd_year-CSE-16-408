import { useEffect, useState } from 'react';
import api, { errMsg, money } from '../api';
import { useAuth } from '../AuthContext';

export default function Payroll() {
  const isAdmin = useAuth().user.role === 'Admin';
  const [slips, setSlips] = useState([]);
  const [emps, setEmps] = useState([]);
  const [form, setForm] = useState({ employee: '', month: new Date().toISOString().slice(0, 7), allowances: '', deductions: '' });
  const [slip, setSlip] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => api.get('/payroll').then((r) => setSlips(r.data));
  useEffect(() => { load(); if (isAdmin) api.get('/employees', { params: { status: 'Active' } }).then((r) => setEmps(r.data)); }, []);

  const generate = async (e) => {
    e.preventDefault();
    try { await api.post('/payroll/generate', form); setMsg({ type: 'success', text: 'Salary slip generated' }); load(); }
    catch (err) { setMsg({ type: 'danger', text: errMsg(err) }); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h3 className="mb-3">{isAdmin ? 'Payroll' : 'My salary slips'}</h3>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {isAdmin && (
        <form className="panel mb-3" onSubmit={generate}>
          <h6>Generate salary slip (basic salary is taken from the employee record)</h6>
          <div className="row g-2 align-items-end">
            <div className="col-md-3"><label className="form-label">Employee</label><select className="form-select" value={form.employee} onChange={set('employee')} required>
              <option value="">Choose…</option>{emps.map((m) => <option key={m._id} value={m._id}>{m.name} ({m.employeeId})</option>)}</select></div>
            <div className="col-md-2"><label className="form-label">Month</label><input type="month" className="form-control" value={form.month} onChange={set('month')} required /></div>
            <div className="col-md-2"><label className="form-label">Allowances</label><input type="number" min="0" className="form-control" value={form.allowances} onChange={set('allowances')} /></div>
            <div className="col-md-2"><label className="form-label">Deductions</label><input type="number" min="0" className="form-control" value={form.deductions} onChange={set('deductions')} /></div>
            <div className="col-md-3"><button className="btn btn-primary w-100">Generate slip</button></div>
          </div>
        </form>
      )}

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr>{isAdmin && <th>Employee</th>}<th>Month</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net pay</th><th></th></tr></thead>
          <tbody>{slips.map((s) => (
            <tr key={s._id}>{isAdmin && <td>{s.employee?.name}</td>}<td>{s.month}</td><td>{money(s.basic)}</td><td>{money(s.allowances)}</td>
              <td>{money(s.deductions)}</td><td className="fw-semibold">{money(s.netPay)}</td>
              <td className="text-end"><button className="btn btn-sm btn-outline-secondary" onClick={() => setSlip(s)}>View slip</button></td></tr>))}
            {!slips.length && <tr><td colSpan="7" className="text-center text-muted py-4">No salary slips yet.</td></tr>}</tbody>
        </table>
      </div>

      {slip && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,.45)' }}><div className="modal-dialog"><div className="modal-content">
          <div className="modal-header"><h5 className="modal-title">Salary slip — {slip.month}</h5><button className="btn-close" onClick={() => setSlip(null)} /></div>
          <div className="modal-body">
            <p className="mb-3"><strong>{slip.employee?.name}</strong> ({slip.employee?.employeeId}) · {slip.employee?.designation}</p>
            <table className="table mb-0"><tbody>
              <tr><td>Basic salary</td><td className="text-end">{money(slip.basic)}</td></tr>
              <tr><td>Allowances</td><td className="text-end">+ {money(slip.allowances)}</td></tr>
              <tr><td>Deductions</td><td className="text-end">− {money(slip.deductions)}</td></tr>
              <tr className="fw-bold"><td>Net pay</td><td className="text-end">{money(slip.netPay)}</td></tr></tbody></table>
          </div>
          <div className="modal-footer"><button className="btn btn-primary" onClick={() => window.print()}>Print</button></div>
        </div></div></div>
      )}
    </>
  );
}
