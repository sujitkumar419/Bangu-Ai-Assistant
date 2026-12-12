import React, { useState } from 'react';
import axios from 'axios';
import { X, Lock, Mail, User } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const payload = isSignup ? { username, email, password } : { email, password };
      const res = await axios.post(`${import.meta.env.VITE_API_URL || "https://bangu-ai-assistant.onrender.com"}${endpoint}`, payload);
      localStorage.setItem('bangu_token', res.data.access_token);
      localStorage.setItem('bangu_user', JSON.stringify(res.data.user));
      onAuthSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bangu-card w-full max-w-md rounded-2xl p-6 relative shadow-2xl">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 opacity-70 hover:opacity-100">
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold mb-1">
          {isSignup ? 'Create Bangu AI Account' : 'Welcome Back to Bangu AI'}
        </h2>
        <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
          Apne personal themes, voice settings, aur ML habit models ko sync karein.
        </p>
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className="text-xs font-medium block mb-1">Username</label>
              <div className="flex items-center bangu-elevated rounded-xl px-3 py-2 border border-white/10">
                <User className="w-4 h-4 mr-2 opacity-60" />
                <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Sujit Kumar" className="bg-transparent w-full text-sm focus:outline-none" />
              </div>
            </div>
          )}
          <div>
            <label className="text-xs font-medium block mb-1">Email</label>
            <div className="flex items-center bangu-elevated rounded-xl px-3 py-2 border border-white/10">
              <Mail className="w-4 h-4 mr-2 opacity-60" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sujit@example.com" className="bg-transparent w-full text-sm focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium block mb-1">Password</label>
            <div className="flex items-center bangu-elevated rounded-xl px-3 py-2 border border-white/10">
              <Lock className="w-4 h-4 mr-2 opacity-60" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="bg-transparent w-full text-sm focus:outline-none" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-50" style={{ backgroundColor: 'var(--accent-primary)' }}>
            {loading ? 'Processing...' : isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>
        <div className="mt-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          {isSignup ? 'Pehle se account hai?' : 'Naya account banana hai?'}{' '}
          <button type="button" onClick={() => { setIsSignup(!isSignup); setError(''); }} className="font-semibold underline" style={{ color: 'var(--accent-primary)' }}>
            {isSignup ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
}



