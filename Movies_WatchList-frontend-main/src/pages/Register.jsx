import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    setErr("");
    setOk("");

    const username = form.username.trim();
    const password = form.password.trim();

    if (username.length < 3) {
      setErr("Username must contain at least 3 characters");
      return;
    }

    if (password.length < 8) {
      setErr("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      await api.post("/api/register", {
        username,
        password,
      });

      setOk("Account created successfully. Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (e) {
      console.error("Registration Error:", e);

      setErr(
        e?.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-8 shadow-lg text-white">

        <h1 className="text-2xl font-bold mb-6 text-center">
          Create Account
        </h1>

        {err && (
          <div className="mb-4 p-3 rounded-lg bg-red-700">
            {err}
          </div>
        )}

        {ok && (
          <div className="mb-4 p-3 rounded-lg bg-green-600">
            {ok}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="text-gray-300 text-sm">
              Username
            </label>

            <input
              autoComplete="username"
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white"
              placeholder="Username"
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
              autoComplete="new-password"
              minLength={8}
              className="mt-1 w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white"
              placeholder="Password"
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
            className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {loading ? "Registering..." : "Register"}
          </button>

        </form>
      </div>
    </div>
  );
}