import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import VoiceOrb from './components/VoiceOrb';
import SystemHealth from './components/SystemHealth';
import ChatConsole from './components/ChatConsole';
import { Zap, Brain } from 'lucide-react';

const API_BASE = 'https://' + 'bangu-ai-assistant.' + 'onrender.com';

function DashboardContent() {
  const { voice } = useTheme();
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bangu_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authOpen, setAuthOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [telemetry, setTelemetry] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const recognitionRef = useRef(null); const keepListeningRef = useRef(false);

  const playAudio = (url) => {
    if (!url) return;
    if (audioRef.current) audioRef.current.pause();
    if (recognitionRef.current) { try { recognitionRef.current.abort(); } catch(e){} } const audio = new Audio("data:audio/mp3;base64," + url);
    audioRef.current = audio;
    setIsSpeaking(true);
    audio.onended = () => { audioRef.current = null; setIsSpeaking(false); if (keepListeningRef.current) { setTimeout(() => startFreshMic(), 800); } };
    audio.onerror = () => setIsSpeaking(false);
    audio.play().catch(() => setIsSpeaking(false));
  };

  const fetchTelemetryAndHabits = async () => {
    try {
      const [sysRes, recRes] = await Promise.all([
        axios.get(`${API_BASE}/api/system/status`),
        axios.get(`${API_BASE}/api/analytics/overview`, { params: { user_id: user?.id || 1 } })
      ]);
      setTelemetry(sysRes.data);
      setRecommendations(recRes.data.recommendations || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchTelemetryAndHabits();
    const timer = setInterval(fetchTelemetryAndHabits, 8000);
    return () => clearInterval(timer);
  }, [user]);
  const handleSendMessage = async (text) => {
          const actText = (res.data.action_taken || '').toLowerCase();
      const cmdLower = text.toLowerCase();
      const ytSearch = 'https://' + 'https://www.youtube.com/results?search_query=';
      const ytHome = 'https://' + 'https://www.youtube.com/results?search_query=';
      const ggSearch = 'https://' + 'https://www.google.com/search?q=';
      const ggHome = 'https://' + 'https://www.google.com/search?q=';
      const waHome = 'https://' + 'https://whatsapp.com';
      if (actText.includes('youtube') || cmdLower.includes('youtube') || cmdLower.includes('bajao') || cmdLower.includes('song')) {
        const q = text.replace(/youtube|par|open|karo|search|bajao|play|ke|songs?/gi, '').trim();
        window.open(q.length > 1 ? ytSearch + encodeURIComponent(q) : ytHome, '_blank');
      } else if (actText.includes('whatsapp') || cmdLower.includes('whatsapp')) {
        window.open(waHome, '_blank');
      } else if (actText.includes('chrome') || actText.includes('google') || cmdLower.includes('search')) {
        const q = text.replace(/google|chrome|par|open|karo|search/gi, '').trim();
        window.open(q.length > 1 ? ggSearch + encodeURIComponent(q) : ggHome, '_blank');
      }
      setMessages((prev) => [...prev, { role: 'user', text }]);
    setIsThinking(true);
    try {
      const token = localStorage.getItem('bangu_token');
      const res = await axios.post(`${API_BASE}/api/assistant/command`, {
        command: text,
        voice_id: voice
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const reply = res.data.reply || res.data.response || 'Command executed.';
      const action = res.data.action_taken || res.data.intent || null;
      const audioUrl = res.data.audio_base64 || null;
            const actText = (res.data.action_taken || '').toLowerCase();
      const cmdLower = text.toLowerCase();
      const ytSearch = 'https://' + 'https://www.youtube.com/results?search_query=';
      const ytHome = 'https://' + 'https://www.youtube.com/results?search_query=';
      const ggSearch = 'https://' + 'https://www.google.com/search?q=';
      const ggHome = 'https://' + 'https://www.google.com/search?q=';
      const waHome = 'https://' + 'https://whatsapp.com';
      if (actText.includes('youtube') || cmdLower.includes('youtube') || cmdLower.includes('bajao') || cmdLower.includes('song')) {
        const q = text.replace(/youtube|par|open|karo|search|bajao|play|ke|songs?/gi, '').trim();
        window.open(q.length > 1 ? ytSearch + encodeURIComponent(q) : ytHome, '_blank');
      } else if (actText.includes('whatsapp') || cmdLower.includes('whatsapp')) {
        window.open(waHome, '_blank');
      } else if (actText.includes('chrome') || actText.includes('google') || cmdLower.includes('search')) {
        const q = text.replace(/google|chrome|par|open|karo|search/gi, '').trim();
        window.open(q.length > 1 ? ggSearch + encodeURIComponent(q) : ggHome, '_blank');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: reply, action, audioUrl }]);
      if (audioUrl) playAudio(audioUrl);
      fetchTelemetryAndHabits();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Backend se connection nahi ho paya. Check karein ki port 8000 chal raha hai.' }
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const startFreshMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !keepListeningRef.current) return;
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch (e) {}
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => {
      setIsListening(false);
      if (keepListeningRef.current && !audioRef.current) {
        setTimeout(() => startFreshMic(), 600);
      }
    };
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      if (transcript) {
        try { recognition.abort(); } catch (err) {}
        handleSendMessage(transcript);
      }
    };
    recognitionRef.current = recognition;
    try { recognition.start(); } catch (e) {}
  };

  useEffect(() => {
    const onFocus = () => {
      if (keepListeningRef.current && !isThinking && !isSpeaking && !audioRef.current) {
        startFreshMic();
      }
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [isThinking, isSpeaking]);

  const handleToggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert('Chrome ya Edge use karein.'); return; }
    if (keepListeningRef.current) {
      keepListeningRef.current = false;
      if (recognitionRef.current) { try { recognitionRef.current.abort(); } catch (e) {} }
      setIsListening(false);
      return;
    }
    keepListeningRef.current = true;
    startFreshMic();
  };

  const handleLogout = () => { localStorage.removeItem('bangu_token'); localStorage.removeItem('bangu_user'); setUser(null); };

  return (
    <div className="min-h-screen p-4 md:p-6 max-w-7xl mx-auto space-y-5">
      <Navbar user={user} onOpenAuth={() => setAuthOpen(true)} onLogout={handleLogout} osName={telemetry?.os} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-5">
          <div className="bangu-card p-5 rounded-2xl shadow-lg">
            <VoiceOrb isListening={isListening} isSpeaking={isSpeaking} isThinking={isThinking} onToggleMic={handleToggleMic} />
          </div>
          <SystemHealth telemetry={telemetry} />
          <div className="bangu-card p-5 rounded-2xl shadow-lg space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2"><Brain className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />ML Behavioral Predictions</h3>
            <div className="flex flex-wrap gap-2">
              {(recommendations.length ? recommendations : ['Open VS Code', 'Check System Status', 'Play Focus Music']).map((item, idx) => (
                <button key={idx} type="button" onClick={() => handleSendMessage(item)} className="text-xs px-3 py-1.5 rounded-xl bangu-elevated hover:opacity-90 transition flex items-center gap-1.5 border border-white/5">
                  <Zap className="w-3 h-3" style={{ color: 'var(--accent-secondary)' }} />{item}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-8">
          <ChatConsole messages={messages} onSendMessage={handleSendMessage} isThinking={isThinking} onReplayAudio={playAudio} />
        </div>
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onAuthSuccess={(u) => setUser(u)} />
    </div>
  );
}

export default function App() {
  return (<ThemeProvider><DashboardContent /></ThemeProvider>);
}












