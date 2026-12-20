import React from 'react';
import { BellRing, X } from 'lucide-react';
import { usePulse } from '../context/PulseContext';

export const NotificationToast: React.FC = () => {
  const { dispatchAlert, clearDispatchAlert } = usePulse();

  if (!dispatchAlert) return null;

  return (
    <div
      role="alert"
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 50,
        maxWidth: 380,
        width: 'calc(100% - 32px)'
      }}
    >
      <div
        className="card"
        style={{
          padding: 14,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 10,
          border: '1px solid var(--accent-primary)'
        }}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          <BellRing size={18} color="var(--accent-primary)" style={{ marginTop: 2, flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{dispatchAlert.title}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {dispatchAlert.message}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              {dispatchAlert.createdAt}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={clearDispatchAlert}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
