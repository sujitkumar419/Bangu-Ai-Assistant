import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ThemeContext = createContext();

export const THEMES = [
  { id: 'midnight', name: 'Midnight Indigo', dot: '#6366f1' },
  { id: 'rose', name: 'Champagne Rose', dot: '#fb7185' },
  { id: 'emerald', name: 'Emerald Cyber', dot: '#10b981' },
  { id: 'light', name: 'Pearl Light', dot: '#2563eb' }
];

export const VOICES = [
  { id: 'hi-IN-SwaraNeural', label: 'Swara (Sweet Female)' },
  { id: 'en-IN-NeerjaNeural', label: 'Neerja (Pro English)' },
  { id: 'hi-IN-MadhurNeural', label: 'Madhur (Calm Male)' }
];

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('bangu_theme') || 'midnight');
  const [voice, setVoice] = useState(localStorage.getItem('bangu_voice') || 'hi-IN-SwaraNeural');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bangu_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('bangu_voice', voice);
  }, [voice]);

  const updatePreferences = async (newTheme, newVoice) => {
    if (newTheme) setTheme(newTheme);
    if (newVoice) setVoice(newVoice);
    const token = localStorage.getItem('bangu_token');
    if (token) {
      try {
        await axios.put(
          'http://127.0.0',
          { preferred_theme: newTheme || theme, preferred_voice: newVoice || voice },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (err) {}
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, voice, updatePreferences }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);




