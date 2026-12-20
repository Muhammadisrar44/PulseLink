import React, { useState } from 'react';
import {
  Activity,
  Crown,
  Droplets,
  LogOut,
  MapPin,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  RotateCcw,
  Shield,
  UserCheck,
  X
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';

export type AppViewKey =
  | 'auth'
  | 'account-settings'
  | 'emergency-blood'
  | 'pakistan-map'
  | 'blood-donors'
  | 'messages-status';

interface SidebarNavProps {
  activeView: AppViewKey;
  onSelectView: (view: AppViewKey) => void;
  onOpenAuthTab: (tab: 'signup' | 'signin') => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeView,
  onSelectView,
}) => {
  const {
    user,
    sidebarOpen,
    setSidebarOpen,
    logoutAccount,
    setUpgradeModalOpen,
    locateUser,
    resetDemoData
  } = usePulse();

  const [quickResetNote, setQuickResetNote] = useState<string | null>(null);

  const go = (view: AppViewKey) => {
    onSelectView(view);
    setSidebarOpen(false);
  };

  const navBtnStyle: React.CSSProperties = {
    width: '100%',
    justifyContent: 'flex-start',
    textAlign: 'left',
    gap: 8
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        style={{
          position: 'fixed',
          left: 12,
          bottom: 16,
          zIndex: 35,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.12)'
        }}
      >
        {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
        <span>{sidebarOpen ? 'Close Menu' : 'Menu'}</span>
      </button>

      {sidebarOpen && (
        <aside
          aria-label="PulseLink Sidebar Menu"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            bottom: 0,
            width: 304,
            maxWidth: '88vw',
            background: 'var(--bg-surface)',
            borderRight: '1px solid var(--border-subtle)',
            padding: 18,
            zIndex: 45,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflowY: 'auto',
            textAlign: 'left'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'stretch' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={18} color="var(--accent-primary)" />
                <strong>PulseLink Menu</strong>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="card" style={{ padding: 12, fontSize: 12, textAlign: 'left' }}>
              <div style={{ fontWeight: 700 }}>
                {user.name || 'Guest User'} {user.otpVerified ? '• Verified' : ''}
              </div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                {user.bloodGroup} &bull; {user.city} &bull; {user.points} Pts
              </div>
            </div>

            {/* Strictly ordered: 1. Sign In / Sign Up, 2. Account & Settings, 3. Emergency Blood, then rest */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>
<button
                type="button"
                className={`btn ${activeView === 'emergency-blood' ? 'btn-primary' : 'btn-ghost'}`}
                style={navBtnStyle}
                onClick={() => go('emergency-blood')}
              >
                <Radio size={15} />
                <span>3. Emergency Blood</span>
              </button>

              <button
                type="button"
                className={`btn ${activeView === 'pakistan-map' ? 'btn-primary' : 'btn-ghost'}`}
                style={navBtnStyle}
                onClick={() => go('pakistan-map')}
              >
                <MapPin size={15} />
                <span>4. Pakistan Map</span>
              </button>

              <button
                type="button"
                className={`btn ${activeView === 'blood-donors' ? 'btn-primary' : 'btn-ghost'}`}
                style={navBtnStyle}
                onClick={() => go('blood-donors')}
              >
                <Droplets size={15} />
                <span>5. Blood Donors</span>
              </button>

              <button
                type="button"
                className={`btn ${activeView === 'messages-status' ? 'btn-primary' : 'btn-ghost'}`}
                style={navBtnStyle}
                onClick={() => go('messages-status')}
              >
                <MessageSquare size={15} />
                <span>6. Messages &amp; Status</span>
              </button>
            </nav>

            <div
              style={{
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                alignItems: 'stretch'
              }}
            >
<button
                type="button"
                className="btn btn-ghost"
                style={navBtnStyle}
                onClick={() => {
                  setSidebarOpen(false);
                  setUpgradeModalOpen(true);
                }}
              >
                <Crown size={14} />
                <span>Pro Donor Criteria</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                style={navBtnStyle}
                onClick={() => {
                  locateUser();
                  setSidebarOpen(false);
                }}
              >
                <UserCheck size={14} />
                <span>Sync GPS Location</span>
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                style={navBtnStyle}
                onClick={() => {
                  const res = resetDemoData('comms');
                  setQuickResetNote(res.message || 'Messages & alerts reset.');
                }}
              >
                <RotateCcw size={14} />
                <span>Reset Messages &amp; Alerts</span>
              </button>

              {quickResetNote && (
                <div style={{ fontSize: 11, color: 'var(--accent-success)', textAlign: 'left' }}>
                  {quickResetNote}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              alignItems: 'stretch'
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 6
              }}
            >
              <Shield size={13} />
              <span>Privacy: {user.privacyMode.toUpperCase()}</span>
            </div>

            {(user.name || user.phone || user.otpVerified) && (
              <button
                type="button"
                className="btn btn-secondary"
                style={navBtnStyle}
                onClick={() => {
                  logoutAccount();
                  setSidebarOpen(false);
                }}
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            )}
          </div>
        </aside>
      )}
    </>
  );
};
