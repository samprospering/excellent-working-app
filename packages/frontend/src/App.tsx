import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';

function Home() {
  const { user, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState<string>('checking...');
  useEffect(() => {
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:4000/api';
    fetch(`${base}/health`)
      .then(async (r) => {
        if (r.ok) setApiStatus('online');
        else setApiStatus('offline');
      })
      .catch(() => setApiStatus('offline'));
  }, []);
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="p-6 rounded-lg shadow bg-white space-y-2">
        <h1 className="text-2xl font-bold">prosPer</h1>
        <p className="text-slate-600">Backend status: {apiStatus}</p>
        {user ? (
          <div className="space-y-2">
            <div className="text-sm">
              Logged in as {user.email} ({user.role})
            </div>
            <button className="bg-slate-800 text-white px-3 py-1 rounded" onClick={() => logout()}>
              Logout
            </button>
          </div>
        ) : (
          <Link className="text-blue-600 underline" to="/login">
            Go to Login
          </Link>
        )}
      </div>
    </div>
  );
}

function AppRoutes() {
  const [apiStatus, setApiStatus] = useState<string>('checking...');

  useEffect(() => {
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:4000/api';
    fetch(`${base}/health`)
      .then(async (r) => {
        if (r.ok) setApiStatus('online');
        else setApiStatus('offline');
      })
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
