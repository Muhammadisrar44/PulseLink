import React, { useState } from 'react';
import {
  Activity,
  BadgeCheck,
  Droplets,
  KeyRound,
  LogOut,
  MapPin,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Settings as SettingsIcon,
  ShieldAlert,
  X
} from 'lucide-react';
import { PulseProvider, usePulse } from './context/PulseContext';
import { DispatchView } from './components/DispatchView';
import { DonorDirectoryView } from './components/DonorDirectoryView';
import { ProfileView } from './components/ProfileView';
import { CommunicationsView } from './components/CommunicationsView';
import { MapWorkspace } from './components/MapWorkspace';
import { AppViewKey, SidebarNav } from './components/SidebarNav';
import { AuthModal } from './components/AuthModal';
import { UpgradeModal } from './components/UpgradeModal';
import { NotificationToast } from './components/NotificationToast';
import { CallOverlay } from './components/CallOverlay';

const PulseShell: React.FC = () => {
  const {
    user,
    activeLocationLabel,
    accountWelcomeMessage,
    dismissWelcomeMessage,
    setAuthModalOpen,
    logoutAccount,
    sidebarOpen,
    setSidebarOpen,
    dispatchAlert,
    clearDispatchAlert,
    activeChatCenterId,
    closeChat,
    setActiveSection,
    setActiveTab
  } = usePulse();

  // First-time open shows Sign In / Sign Up first, then Account & Settings second
  const [activeView, setActiveView] = useState<AppViewKey>('auth');

  const handleSelectView = (view: AppViewKey) => {
    setActiveView(view);
    if (view === 'messages-status') {
      setActiveSection('communications');
      setActiveTab('communications');
    } else if (view === 'pakistan-map' || view === 'emergency-blood') {
      setActiveSection('dispatch');
      setActiveTab('dispatch');
    } else if (view === 'blood-donors') {
      setActiveSection('donors');
      setActiveTab('donors');
    } else {
      setActiveSection('profile');
      setActiveTab('profile');
    }
  };

  const openAuthFlow = (mode: 'signup' | 'signin') => {
    setActiveView('auth');
    setAuthModalOpen(true);
    void mode;
  };

  return (
    <div className="app-shell" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SidebarNav
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenAuthTab={openAuthFlow}
      />
      <AuthModal />
      <UpgradeModal />
      <NotificationToast />
      <CallOverlay />

      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '12px 18px'
        }}
      >
        <div
          style={{
            maxWidth: 1160,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              >
                {sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
              </button>

              <Activity size={22} color="var(--accent-primary)" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: '-0.01em' }}>
                  PulseLink
                </h1>
                {user.otpVerified && (
                  <span className="badge badge-green">
                    <BadgeCheck size={12} style={{ marginRight: 3 }} />
                    Verified
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', paddingLeft: 2 }}>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                {user.name
                  ? `${user.name} • ${user.bloodGroup} • ${activeLocationLabel}`
                  : `Location: ${activeLocationLabel}`}
              </span>
            </div>
          </div>

          {/* Strictly ordered top tabs: 1. Sign In / Sign Up, 2. Account & Settings, 3. Emergency Blood, then rest */}
          <nav
            aria-label="Primary Navigation"
            style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}
          >
            <button
              type="button"
              className={`pill ${activeView === 'auth' ? 'active' : ''}`}
              onClick={() => handleSelectView('auth')}
            >
              <KeyRound size={14} style={{ marginRight: 5 }} />
              Sign In / Sign Up
            </button>

            <button
              type="button"
              className={`pill ${activeView === 'account-settings' ? 'active' : ''}`}
              onClick={() => handleSelectView('account-settings')}
            >
              <SettingsIcon size={14} style={{ marginRight: 5 }} />
              Account &amp; Settings
            </button>

            <button
              type="button"
              className={`pill ${activeView === 'emergency-blood' ? 'active' : ''}`}
              onClick={() => handleSelectView('emergency-blood')}
            >
              <Radio size={14} style={{ marginRight: 5 }} />
              Emergency Blood
            </button>

            <button
              type="button"
              className={`pill ${activeView === 'pakistan-map' ? 'active' : ''}`}
              onClick={() => handleSelectView('pakistan-map')}
            >
              <MapPin size={14} style={{ marginRight: 5 }} />
              Pakistan Map
            </button>

            <button
              type="button"
              className={`pill ${activeView === 'blood-donors' ? 'active' : ''}`}
              onClick={() => handleSelectView('blood-donors')}
            >
              <Droplets size={14} style={{ marginRight: 5 }} />
              Blood Donors
            </button>

            <button
              type="button"
              className={`pill ${activeView === 'messages-status' ? 'active' : ''}`}
              onClick={() => handleSelectView('messages-status')}
            >
              <MessageSquare size={14} style={{ marginRight: 5 }} />
              Messages &amp; Status
            </button>

            {(user.name || user.phone || user.otpVerified) && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => logoutAccount()}
                aria-label="Logout"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {accountWelcomeMessage && (
        <div
          role="status"
          style={{
            background: 'var(--bg-subtle)',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '10px 18px'
          }}
        >
          <div
            style={{
              maxWidth: 1160,
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              fontSize: 13
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BadgeCheck size={16} color="var(--accent-success)" />
              <span>{accountWelcomeMessage}</span>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={dismissWelcomeMessage}
              aria-label="Dismiss welcome message"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {dispatchAlert && (
        <div
          role="status"
          style={{
            background: 'var(--bg-elevated)',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '10px 18px'
          }}
        >
          <div
            style={{
              maxWidth: 1160,
              margin: '0 auto',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <ShieldAlert size={16} color="var(--accent-primary)" />
              <div>
                <strong>{dispatchAlert.title}</strong> (Compatible for{' '}
                <strong>{dispatchAlert.targetBloodGroup}</strong>): <span>{dispatchAlert.message}</span>{' '}
                —{' '}
                <span>
                  Matched Recipients ({dispatchAlert.matchedRecipientsCount}):{' '}
                  {dispatchAlert.matchedRecipientNames.length > 0
                    ? dispatchAlert.matchedRecipientNames.join(', ')
                    : 'No compatible donors in active list'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={clearDispatchAlert}
              aria-label="Dismiss alert"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      <main style={{ flex: 1, maxWidth: 1160, width: '100%', margin: '0 auto', padding: '18px' }}>
        {activeView === 'auth' && (
          <section className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
              Sign In or Create Verified Account (Password + 6-Digit OTP)
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              Create a new account with 6-digit OTP verification or sign in with your registered mobile number and password.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setAuthModalOpen(true)}
              >
                <KeyRound size={15} />
                <span>Open Sign In / Create Account Window</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleSelectView('account-settings')}
              >
                Go to Account &amp; Settings
              </button>
            </div>
          </section>
        )}
        {activeView === 'account-settings' && <ProfileView />}
        {activeView === 'emergency-blood' && <DispatchView />}
        {activeView === 'pakistan-map' && <MapWorkspace />}
        {activeView === 'blood-donors' && <DonorDirectoryView />}
        {activeView === 'messages-status' && <CommunicationsView />}
      </main>

      {activeChatCenterId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Coordinator Chat"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 40
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 460,
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                Coordination Channel ({activeChatCenterId})
              </h2>
              <button type="button" className="btn btn-ghost" onClick={closeChat} aria-label="Close chat">
                <X size={16} />
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              Coordinator channel active. Thread encryption and privacy rules are enforced.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  closeChat();
                  handleSelectView('messages-status');
                }}
              >
                Open Messages &amp; Status
              </button>
              <button type="button" className="btn btn-primary" onClick={closeChat}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <PulseProvider>
      <PulseShell />
    </PulseProvider>
  );
};

export default App;
