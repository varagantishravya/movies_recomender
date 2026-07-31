import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api.js';
import { AuthContext } from '../App.jsx';

export default function Login() {
  const { setUser } = useContext(AuthContext);

  const [form, setForm] = useState({
    username: '',
    password: '',
  });

  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');

    const username = form.username.trim();
    const password = form.password.trim();

    // Input validation
    if (!username) {
      setErr('Username is required');
      return;
    }

    if (password.length < 8) {
      setErr('Password must contain at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        username,
        password,
      };

      const { data } = await api.post('/api/login', payload);

      localStorage.setItem('token', (data.token || '').trim());
      localStorage.setItem('username', data.username);
      localStorage.setItem('role', data.role);

      setUser({
        username: data.username,
        role: data.role,
      });

      navigate('/movies');
    } catch (e) {
      console.error('Login error:', e);

      setErr(
        e?.response?.data?.message ||
        'Unable to login. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-8 shadow-lg">

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mt-3 text-white">
            Welcome back
          </h1>
          <p className="text-gray-400 mt-1">
            Login to continue
          </p>
        </div>

        {err && (
          <div className="mb-4 p-2 rounded-lg bg-red-700 text-white text-sm">
            {err}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">

          <div>
            <label className="text-gray-300 text-sm">
              Username
            </label>

            <input
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 text-white border border-gray-600"
              placeholder="Username"
              autoComplete="username"
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm">
              Password
            </label>

            <input
              type="password"
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 text-white border border-gray-600"
              placeholder="Password"
              autoComplete="current-password"
              minLength={8}
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium transition"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="text-sm text-gray-400 mt-4 text-center">
          No account?{" "}
          <Link
            className="text-red-500 hover:underline"
            to="/register"
          >
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}