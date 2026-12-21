import { useEffect, useState } from 'react';
import api, { errMsg, fmtDate } from '../api';
import { useAuth } from '../AuthContext';

const badge = { Pending: 'text-bg-warning', Approved: 'text-bg-success', Rejected: 'text-bg-danger' };
const empty = { leaveType: 'Casual', fromDate: '', toDate: '', reason: '' };

export default function Leaves() {
  const { user } = useAuth();
  const canReview = user.role !== 'Employee';
  const [list, setList] = useState([]);
  const [bal, setBal] = useState({});
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => {
    api.get('/leaves').then((r) => setList(r.data));
    api.get('/leaves/balance').then((r) => setBal(r.data));
  };
  useEffect(load, []);

  const apply = async (e) => {
    e.preventDefault();
    try { await api.post('/leaves', form); setForm(empty); setMsg({ type: 'success', text: 'Leave request sent' }); load(); }
    catch (err) { setMsg({ type: 'danger', text: errMsg(err) }); }
  };
  const review = async (id, status) => {
    try { await api.put(`/leaves/${id}/status`, { status }); load(); }
    catch (err) { setMsg({ type: 'danger', text: errMsg(err) }); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h3 className="mb-3">Leaves</h3>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="row g-3 mb-3">
        {Object.entries(bal).map(([t, b]) => (
          <div className="col-4" key={t}><div className="stat"><div className="num">{b.remaining}<span className="fs-6 text-muted"> / {b.total}</span></div>
            <div className="small text-muted">{t} leave remaining</div></div></div>))}
      </div>

      <form className="panel mb-3" onSubmit={apply}>
        <h6>Apply for leave</h6>
        <div className="row g-2 align-items-end">
          <div className="col-md-2"><label className="form-label">Type</label><select className="form-select" value={form.leaveType} onChange={set('leaveType')}>
            <option>Casual</option><option>Sick</option><option>Earned</option></select></div>
          <div className="col-md-2"><label className="form-label">From</label><input type="date" className="form-control" value={form.fromDate} onChange={set('fromDate')} required /></div>
          <div className="col-md-2"><label className="form-label">To</label><input type="date" className="form-control" value={form.toDate} onChange={set('toDate')} required /></div>
          <div className="col-md-4"><label className="form-label">Reason</label><input className="form-control" value={form.reason} onChange={set('reason')} required /></div>
          <div className="col-md-2"><button className="btn btn-primary w-100">Send request</button></div>
        </div>
      </form>

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr>{canReview && <th>Employee</th>}<th>Type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Status</th>{canReview && <th></th>}</tr></thead>
          <tbody>{list.map((l) => (
            <tr key={l._id}>{canReview && <td>{l.employee?.name}</td>}
              <td>{l.leaveType}</td><td>{fmtDate(l.fromDate)} – {fmtDate(l.toDate)}</td><td>{l.days}</td><td>{l.reason}</td>
              <td><span className={`badge ${badge[l.status]}`}>{l.status}</span></td>
              {canReview && <td className="text-end text-nowrap">{l.status === 'Pending' && <>
                <button className="btn btn-sm btn-success me-1" onClick={() => review(l._id, 'Approved')}>Approve</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => review(l._id, 'Rejected')}>Reject</button></>}</td>}
            </tr>))}
            {!list.length && <tr><td colSpan="7" className="text-center text-muted py-4">No leave requests yet.</td></tr>}</tbody>
        </table>
      </div>
    </>
  );
}
