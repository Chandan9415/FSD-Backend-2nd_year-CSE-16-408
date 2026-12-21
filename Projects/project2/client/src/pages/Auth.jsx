import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      isLogin ? await login(form.email, form.password) : await register(form);
      nav('/');
    } catch (err) { setError(errMsg(err)); }
    setBusy(false);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <h1 className="fw-semibold">People, attendance, leave and pay in one place.</h1>
        <p className="text-white-50">Sign in with the account HR created for you.</p>
      </div>
      <div className="d-flex align-items-center justify-content-center p-4">
        <form onSubmit={submit} style={{ width: '100%', maxWidth: 360 }}>
          <h3 className="mb-4">{isLogin ? 'Sign in' : 'Create your account'}</h3>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {!isLogin && (
            <div className="mb-3"><label className="form-label">Full name</label>
              <input className="form-control" value={form.name} onChange={set('name')} required /></div>
          )}
          <div className="mb-3"><label className="form-label">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={set('email')} required /></div>
          <div className="mb-3"><label className="form-label">Password</label>
            <input type="password" className="form-control" minLength={6} value={form.password} onChange={set('password')} required /></div>
          <button className="btn btn-primary w-100" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}</button>
          <p className="mt-3 small text-center">
            {isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Already registered? <Link to="/login">Sign in</Link></>}
          </p>
        </form>
      </div>
    </div>
  );
}
