import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User as UserIcon, Sparkles, Terminal, Volume2 } from 'lucide-react';

export default function ChatConsole({ messages, onSendMessage, isThinking, onReplayAudio }) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="bangu-card rounded-2xl shadow-lg flex flex-col h-[540px] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-sm font-bold">Neural Command & Chat Console</h2>
        </div>
        <span className="text-[11px] px-2.5 py-0.5 rounded-full bangu-elevated" style={{ color: 'var(--text-muted)' }}>
          Llama-3.3 + PyTorch DL Engine
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-70 space-y-2">
            <Bot className="w-10 h-10" style={{ color: 'var(--accent-primary)' }} />
            <p className="text-sm font-semibold">Namaste Sujit! Main Bangu AI hoon.</p>
            <p className="text-xs max-w-sm" style={{ color: 'var(--text-muted)' }}>
              Try: "Open Chrome", "Check system battery", "YouTube par Lo-fi music chalao", ya koi bhi AI/DL sawaal poochein.
            </p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role !== 'user' && (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 mt-1" style={{ backgroundColor: 'var(--accent-primary)' }}>
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow ${msg.role === 'user' ? 'text-white rounded-br-sm' : 'bangu-elevated rounded-bl-sm border border-white/5'}`} style={msg.role === 'user' ? { backgroundColor: 'var(--accent-primary)' } : {}}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
              {msg.action && (
                <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Action: {msg.action}</span>
                </div>
              )}
              {msg.audioUrl && (
                <button type="button" onClick={() => onReplayAudio(msg.audioUrl)} className="mt-2 flex items-center gap-1 text-[11px] opacity-80 hover:opacity-100 underline">
                  <Volume2 className="w-3 h-3" /> Replay Voice
                </button>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center bangu-elevated shrink-0 mt-1">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {isThinking && (
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            <Bot className="w-4 h-4 animate-spin" style={{ color: 'var(--accent-primary)' }} />
            <span>Bangu is thinking & executing...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={handleSubmit} className="p-3.5 border-t border-white/10 flex items-center gap-2.5">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a command or ask anything..." className="flex-1 bangu-elevated rounded-xl px-4 py-2.5 text-sm focus:outline-none border border-white/10" />
        <button type="submit" disabled={!input.trim() || isThinking} className="p-2.5 rounded-xl text-white shadow-md transition hover:opacity-90 disabled:opacity-40" style={{ backgroundColor: 'var(--accent-primary)' }}>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}



