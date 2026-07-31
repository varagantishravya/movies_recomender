import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api.js';
import { AuthContext } from '../App.jsx';

export default function Login() {
  const { setUser } = useContext(AuthContext);
  const [form, setForm] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      const payload = {
        username: form.username.trim(),
        password: form.password.trim(),
      };
      const { data } = await api.post('/api/login', payload);
      localStorage.setItem('token', (data.token || '').trim());
      localStorage.setItem('username', data.username);
      localStorage.setItem('role', data.role);
      setUser({ username: data.username, role: data.role });
      navigate('/movies');
    } catch (e) {
      const serverMsg = e?.response?.data?.message;
      const code = e?.response?.status;
      setErr(serverMsg || (code ? `Login failed (HTTP ${code})` : 'Login failed (network error)'));
      
      console.error('Login error:', e?.response?.data || e.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-8 shadow-lg">
        <div className="text-center mb-6">
          
          <h1 className="text-2xl font-bold mt-3 text-white">Welcome back</h1>
          <p className="text-gray-400 mt-1">Login to continue</p>
        </div>

        {err && <div className="mb-4 p-2 rounded-lg bg-red-700 text-white text-sm">{err}</div>}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-gray-300 text-sm">Username</label>
            <input
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 text-white border border-gray-600"
              placeholder="username"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm">Password</label>
            <input
              type="password"
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 text-white border border-gray-600"
              placeholder="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition">Login</button>
        </form>

        <p className="text-sm text-gray-400 mt-4 text-center">
          No account? <Link className="text-red-500 hover:underline" to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}