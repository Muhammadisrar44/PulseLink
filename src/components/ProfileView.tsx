import React, { useState } from 'react';
import {
  BadgeCheck,
  Crown,
  KeyRound,
  Lock,
  RotateCcw,
  Save,
  Shield
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { ALL_BLOOD_GROUPS } from '../data/seedData';
import { BloodGroup, PrivacyMode, ResetScope } from '../types/pulselink';

export const ProfileView: React.FC = () => {
  const {
    user,
    settings,
    updateUser,
    updateSettings,
    setPrivacyMode,
    setAuthModalOpen,
    setUpgradeModalOpen,
    resetDemoData
  } = usePulse();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(user.bloodGroup);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user.otpVerified);
  const [twoFactorPin, setTwoFactorPin] = useState('482910');
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: name.trim() || 'PulseLink Member',
      phone: phone.trim(),
      city: city.trim() || 'Sahiwal',
      bloodGroup
    });
    setSaveNote(
      twoFactorEnabled
        ? `Account saved • Two-Step Verification active (Backup PIN: ${twoFactorPin}).`
        : 'Account & settings saved.'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Account &amp; Security Settings</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
              Manage profile details, Two-Step Verification, number privacy, and platform preferences.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {user.otpVerified ? (
              <span className="badge badge-green">
                <BadgeCheck size={13} style={{ marginRight: 4 }} />
                Verified Account
              </span>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={() => setAuthModalOpen(true)}>
                <KeyRound size={14} />
                <span>Sign In / Verify OTP</span>
              </button>
            )}

            <button type="button" className="btn btn-ghost" onClick={() => setUpgradeModalOpen(true)}>
              <Crown size={14} />
              <span>Pro Status</span>
            </button>


          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="grid-two" style={{ gap: 12 }}>
          <input
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
          />
          <input
            type="tel"
            className="input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number (+92 300 1234567)"
          />
          <input
            type="text"
            className="input"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City (e.g. Sahiwal)"
          />
          <select
            className="select"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
          >
            {ALL_BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>

          <div
            className="card"
            style={{
              padding: 12,
              background: 'var(--bg-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={twoFactorEnabled}
                onChange={(e) => setTwoFactorEnabled(e.target.checked)}
              />
              <Lock size={14} />
              <span>Two-Step Verification (2FA)</span>
            </label>
            {twoFactorEnabled && (
              <input
                type="text"
                maxLength={6}
                className="input"
                value={twoFactorPin}
                onChange={(e) => setTwoFactorPin(e.target.value)}
                placeholder="6-digit security PIN"
              />
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={15} />
              <span>Save Account &amp; Settings</span>
            </button>
          </div>
        </form>

        {saveNote && (
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-success)' }}>{saveNote}</div>
        )}

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Shield size={14} color="var(--accent-primary)" />
            <strong>Number Privacy:</strong>
            {(
              [
                { mode: 'open', label: 'Public Number' },
                { mode: 'masked', label: 'Hidden Number' },
                { mode: 'strict', label: 'Coordinator Only' }
              ] as Array<{ mode: PrivacyMode; label: string }>
            ).map((item) => (
              <button
                key={item.mode}
                type="button"
                className={`pill ${user.privacyMode === item.mode ? 'active' : ''}`}
                onClick={() => setPrivacyMode(item.mode)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <input
                type="checkbox"
                checked={settings.soundAlerts}
                onChange={(e) => updateSettings({ soundAlerts: e.target.checked })}
              />
              <span>Alert sound</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <input
                type="checkbox"
                checked={settings.autoSortByActiveLocation}
                onChange={(e) => updateSettings({ autoSortByActiveLocation: e.target.checked })}
              />
              <span>Nearby city first</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <input
                type="checkbox"
                checked={settings.englishMapOnly}
                onChange={(e) => updateSettings({ englishMapOnly: e.target.checked })}
              />
              <span>English map labels</span>
            </label>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 12,
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            alignItems: 'center'
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600 }}>Reset Scope:</span>
          {(
            [
              { scope: 'comms', label: 'Messages & Status' },
              { scope: 'network', label: 'Friends & Requests' },
              { scope: 'donations', label: 'Donations & Pro' },
              { scope: 'all', label: 'All Data' }
            ] as Array<{ scope: ResetScope; label: string }>
          ).map((item) => (
            <button
              key={item.scope}
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                const res = resetDemoData(item.scope);
                setSaveNote(res.message || 'Reset complete.');
              }}
            >
              <RotateCcw size={13} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};