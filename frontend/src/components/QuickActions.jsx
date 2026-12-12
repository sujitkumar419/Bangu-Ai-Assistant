import React from 'react';
import { Youtube, Code2, Camera, Cloud, FolderOpen, Sparkles } from 'lucide-react';

const ACTIONS = [
  { label: 'YouTube', cmd: 'Open YouTube', icon: Youtube, color: '#ef4444' },
  { label: 'VS Code', cmd: 'Open VS Code', icon: Code2, color: '#3b82f6' },
  { label: 'Screenshot', cmd: 'Take a screenshot', icon: Camera, color: '#10b981' },
  { label: 'Weather', cmd: 'What is the weather today?', icon: Cloud, color: '#06b6d4' },
  { label: 'Downloads', cmd: 'Open Downloads folder', icon: FolderOpen, color: '#f59e0b' },
  { label: 'Motivate Me', cmd: 'Give me a motivational quote', icon: Sparkles, color: '#ec4899' }
];

export default function QuickActions({ onTrigger }) {
  return (
    <div className="bangu-card p-5 rounded-2xl shadow-lg">
      <h3 className="text-sm font-bold mb-3">Quick Laptop & AI Actions</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {ACTIONS.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onTrigger(item.cmd)}
              className="bangu-elevated p-3 rounded-xl border border-white/5 hover:border-white/20 transition flex flex-col items-center gap-2 text-center"
            >
              <Icon className="w-5 h-5" style={{ color: item.color }} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}



