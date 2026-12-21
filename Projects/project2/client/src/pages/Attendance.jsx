import { useEffect, useState } from 'react';
import api, { errMsg, fmtTime } from '../api';
import { useAuth } from '../AuthContext';

const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function Attendance() {
  const { user } = useAuth();
  const staff = user.role !== 'Employee';
  const [today, setToday] = useState(null);
  const [month, setMonth] = useState(thisMonth());
  const [rows, setRows] = useState([]);
  const [report, setReport] = useState([]);
  const [tab, setTab] = useState('history');
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => {
    api.get('/attendance/today').then((r) => setToday(r.data)).catch(() => {});
    api.get('/attendance', { params: { month } }).then((r) => setRows(r.data));
    if (staff) api.get('/attendance/report', { params: { month } }).then((r) => setReport(r.data));
  };
  useEffect(load, [month]);

  const act = async (path) => {
    try { await api.post(`/attendance/${path}`); setMsg({ type: 'success', text: path === 'checkin' ? 'Checked in' : 'Checked out' }); load(); }
    catch (e) { setMsg({ type: 'danger', text: errMsg(e) }); }
  };

  return (
    <>
      <h3 className="mb-3">Attendance</h3>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="panel mb-3 d-flex flex-wrap align-items-center gap-3">
        <div>
          <div className="fw-semibold">Today</div>
          <div className="text-muted small">
            {today ? `In ${fmtTime(today.checkIn)}${today.checkOut ? ` · Out ${fmtTime(today.checkOut)} · ${today.hours} h` : ' · not checked out yet'}` : 'You have not checked in yet'}
          </div>
        </div>
        <div className="ms-auto">
          <button className="btn btn-primary me-2" disabled={!!today} onClick={() => act('checkin')}>Check in</button>
          <button className="btn btn-outline-secondary" disabled={!today || !!today?.checkOut} onClick={() => act('checkout')}>Check out</button>
        </div>
      </div>

      <div className="d-flex gap-2 mb-3 align-items-center">
        <input type="month" className="form-control" style={{ maxWidth: 180 }} value={month} onChange={(e) => setMonth(e.target.value)} />
        {staff && <div className="btn-group">
          <button className={`btn btn-sm ${tab === 'history' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab('history')}>Daily records</button>
          <button className={`btn btn-sm ${tab === 'report' ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTab('report')}>Monthly report</button></div>}
      </div>

      <div className="panel table-responsive">
        {tab === 'history' ? (
          <table className="table mb-0"><thead><tr><th>Date</th>{staff && <th>Employee</th>}<th>In</th><th>Out</th><th>Hours</th><th>Status</th></tr></thead>
            <tbody>{rows.map((r) => (<tr key={r._id}><td>{r.date}</td>{staff && <td>{r.employee?.name}</td>}
              <td>{fmtTime(r.checkIn)}</td><td>{fmtTime(r.checkOut)}</td><td>{r.hours}</td><td>{r.status}</td></tr>))}
              {!rows.length && <tr><td colSpan="6" className="text-center text-muted py-4">No attendance recorded for {month}.</td></tr>}</tbody></table>
        ) : (
          <table className="table mb-0"><thead><tr><th>Employee</th><th>Days present</th><th>Total hours</th></tr></thead>
            <tbody>{report.map((r) => (<tr key={r.employee._id}><td>{r.employee.name} ({r.employee.employeeId})</td><td>{r.daysPresent}</td><td>{r.totalHours}</td></tr>))}
              {!report.length && <tr><td colSpan="3" className="text-center text-muted py-4">No data for {month}.</td></tr>}</tbody></table>
        )}
      </div>
    </>
  );
}
