import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import api, { errMsg, money } from '../api';
import { useAuth } from '../AuthContext';

const Stat = ({ label, value, warn }) => (
  <div className="col-6 col-lg-3">
    <div className={`stat h-100 ${warn ? 'warn' : ''}`}><div className="num">{value}</div><div className="text-muted small">{label}</div></div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [bal, setBal] = useState(null);
  const [error, setError] = useState('');
  const staff = user.role !== 'Employee';

  useEffect(() => {
    (staff ? api.get('/dashboard').then((r) => setD(r.data)) : Promise.resolve()).catch((e) => setError(errMsg(e)));
    api.get('/leaves/balance').then((r) => setBal(r.data)).catch(() => {});
  }, [staff]);

  return (
    <>
      <h3 className="mb-3">Hello, {user.name.split(' ')[0]}</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      {!staff && (
        <div className="row g-3">
          {bal && Object.entries(bal).map(([type, b]) => (
            <Stat key={type} label={`${type} leave left (of ${b.total})`} value={b.remaining} />
          ))}
          <div className="col-12"><div className="panel">
            <Link className="btn btn-primary me-2" to="/attendance">Mark attendance</Link>
            <Link className="btn btn-outline-secondary" to="/leaves">Apply for leave</Link>
          </div></div>
        </div>
      )}

      {staff && d && (
        <>
          <div className="row g-3 mb-3">
            <Stat label="Total employees" value={d.totalEmployees} />
            <Stat label="Present today" value={d.presentToday} />
            <Stat label="Absent today" value={d.absentToday} />
            <Stat label="Pending leave requests" value={d.pendingLeaves} warn />
          </div>
          {d.payroll && (
            <div className="panel mb-3">Payroll for {d.payroll.month}: <strong>{money(d.payroll.total)}</strong> across {d.payroll.slips} salary slip(s)</div>
          )}
          <div className="row g-3">
            <div className="col-lg-6"><div className="panel">
              <h6>Employees by department</h6>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={d.departmentCounts}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
                  <Bar dataKey="count" fill="#1F7A6D" /></BarChart>
              </ResponsiveContainer></div></div>
            <div className="col-lg-6"><div className="panel">
              <h6>Check-ins, last 7 days</h6>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={d.last7}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip />
                  <Line type="monotone" dataKey="present" stroke="#16324F" strokeWidth={2} /></LineChart>
              </ResponsiveContainer></div></div>
          </div>
        </>
      )}
    </>
  );
}
