import React from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

export default function VoiceOrb({ isListening, isSpeaking, isThinking, onToggleMic }) {
  let statusText = 'Ready - Click Mic or Type';
  if (isListening) statusText = 'Listening to your voice...';
  else if (isThinking) statusText = 'Processing with DL & AI Brain...';
  else if (isSpeaking) statusText = 'Bangu is speaking...';

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-5">
      <div
        className={`w-28 h-28 rounded-full flex items-center justify-center orb-animate transition-all duration-500 ${
          isListening ? 'scale-110' : ''
        }`}
        style={{
          background: 'radial-gradient(circle at 30% 30%, var(--accent-primary), var(--accent-secondary))'
        }}
      >
        {isSpeaking ? (
          <Volume2 className="w-11 h-11 text-white animate-bounce" />
        ) : isListening ? (
          <MicOff className="w-11 h-11 text-white animate-pulse" />
        ) : (
          <Mic className="w-11 h-11 text-white" />
        )}
      </div>
      <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{statusText}</p>
      <button
        type="button"
        onClick={onToggleMic}
        className="px-4 py-1.5 rounded-full text-xs font-semibold text-white transition shadow-md"
        style={{ backgroundColor: isListening ? '#ef4444' : 'var(--accent-primary)' }}
      >
        {isListening ? 'Stop Listening' : 'Start Voice Command'}
      </button>
    </div>
  );
}



