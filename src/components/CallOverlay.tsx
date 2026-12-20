import React, { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneOff, Shield, Video, VideoOff } from 'lucide-react';
import { usePulse } from '../context/PulseContext';

export const CallOverlay: React.FC = () => {
  const { activeCall, endCall } = usePulse();
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!activeCall) {
      setSeconds(0);
      setMuted(false);
      setCameraOff(false);
      return;
    }
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeCall]);

  if (!activeCall) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 1200,
        width: 340,
        maxWidth: 'calc(100vw - 32px)',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16,
        padding: 16,
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.16)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span className="badge badge-green">
          {activeCall.mode === 'video' ? 'Video Dispatch Call' : 'Audio Dispatch Call'}
        </span>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
          {mins}:{secs}
        </span>
      </div>

      <div style={{ fontWeight: 700, fontSize: 15 }}>{activeCall.centerName}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
        Started at {activeCall.startedAt} &bull; {activeCall.maskedLine}
      </div>

      <div
        style={{
          marginTop: 12,
          padding: '8px 10px',
          borderRadius: 10,
          background: 'var(--bg-app)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 11,
          color: 'var(--text-secondary)'
        }}
      >
        <Shield size={13} />
        <span>
          {activeCall.mode === 'video' && cameraOff
            ? 'Camera paused for privacy'
            : 'Relay line active for emergency blood coordination'}
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '8px 12px' }}
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
        >
          {muted ? <MicOff size={16} /> : <Mic size={16} />}
        </button>

        {activeCall.mode === 'video' && (
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '8px 12px' }}
            onClick={() => setCameraOff((c) => !c)}
            aria-label={cameraOff ? 'Turn camera on' : 'Turn camera off'}
          >
            {cameraOff ? <VideoOff size={16} /> : <Video size={16} />}
          </button>
        )}

        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '8px 14px', background: '#dc2626', borderColor: '#dc2626' }}
          onClick={endCall}
          aria-label="End call"
        >
          <PhoneOff size={16} />
          <span>End</span>
        </button>
      </div>
    </div>
  );
};
