import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/api/register', form);
      setOk('Account created — redirecting to login');
      setTimeout(() => navigate('/login'), 900);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Registration failed');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-8 shadow-lg text-white">
        <h1 className="text-2xl font-bold mb-4 text-center">Create account</h1>

        {err && <div className="mb-3 p-2 rounded-lg bg-red-700 text-white">{err}</div>}
        {ok && <div className="mb-3 p-2 rounded-lg bg-green-600 text-white">{ok}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-gray-300 text-sm">Username</label>
            <input
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white"
              placeholder="username"
              required
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white"
              placeholder="password"
              required
            />
          </div>

          <button type="submit" className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium">Register</button>
        </form>
      </div>
    </div>
  );
}