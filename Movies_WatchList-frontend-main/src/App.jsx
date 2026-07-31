import React, { useState, createContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Movies from './pages/Movies.jsx';
import Watchlist from './pages/Watchlist.jsx';

export const AuthContext = createContext();

export default function App() {
  // Initialize authentication state from local storage
  const [user, setUser] = useState(() => {
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');
    return username ? { username, role } : null;
  });
  useEffect(() => {
  console.log("Authentication state updated:", user);
}, [user]);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {/* Application Routes */}
      <BrowserRouter>
        <Routes>
          <Route
    path="/"
    element={<Navigate to={user ? "/movies" : "/login"} replace />}
/>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/watchlist" element={<Watchlist />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}