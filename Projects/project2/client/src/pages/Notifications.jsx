import { useEffect, useState } from 'react';
import api from '../api';

export default function Notifications() {
  const [list, setList] = useState([]);
  const load = () => api.get('/notifications').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const markAll = async () => { await api.put('/notifications/read-all'); load(); };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Notifications</h3>
        <button className="btn btn-outline-secondary btn-sm" onClick={markAll}>Mark all as read</button>
      </div>
      <div className="panel">
        <ul className="list-group list-group-flush">
          {list.map((n) => (
            <li key={n._id} className={`list-group-item ${n.read ? 'text-muted' : 'fw-semibold'}`}>
              {n.message}<div className="small fw-normal text-muted">{new Date(n.createdAt).toLocaleString()}</div></li>))}
          {!list.length && <li className="list-group-item text-muted">You are all caught up.</li>}
        </ul>
      </div>
    </>
  );
}
