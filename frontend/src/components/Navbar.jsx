import React from 'react';
import { Sparkles, Volume2, LogOut, User } from 'lucide-react';
import { useTheme, THEMES, VOICES } from '../context/ThemeContext';

export default function Navbar({ user, onOpenAuth, onLogout, osName }) {
  const { theme, voice, updatePreferences } = useTheme();

  return (
    <header className="bangu-card px-6 py-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-lg">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
          style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' }}
        >
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight">BANGU AI</h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
              Online
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Autonomous Desktop & Behavioral Engine - {osName || 'Windows'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 bangu-elevated px-3 py-1.5 rounded-xl border border-white/5">
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Theme:</span>
          {THEMES.map((t) => (
            <button
              key={t.id}
              title={t.name}
              onClick={() => updatePreferences(t.id, null)}
              className={`w-5 h-5 rounded-full transition-transform ${
                theme === t.id ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: t.dot }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2 bangu-elevated px-3 py-1.5 rounded-xl border border-white/5">
          <Volume2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <select
            value={voice}
            onChange={(e) => updatePreferences(null, e.target.value)}
            className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
            style={{ color: 'var(--text-main)' }}
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bangu-elevated">
              <User className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
              <span>{user.username}</span>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-md transition hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Sign In / Sign Up
          </button>
        )}
      </div>
    </header>
  );
}



