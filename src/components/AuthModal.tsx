import React, { useState } from 'react';
import { BadgeCheck, KeyRound, Lock, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { ALL_BLOOD_GROUPS } from '../data/seedData';
import { BloodGroup } from '../types/pulselink';

export const AuthModal: React.FC = () => {
  const {
    user,
    authModalOpen,
    setAuthModalOpen,
    pendingOtpCode,
    requestOtpForAccount,
    verifyAccountOtp,
    signInWithCredentials
  } = usePulse();

  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState(user.city || 'Sahiwal');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(user.bloodGroup || 'O+');
  const [otpInput, setOtpInput] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = requestOtpForAccount({ name, phone, password, city, bloodGroup });
    if (!res.ok) {
      setError(res.error || 'Could not send OTP.');
      return;
    }
    setNotice(res.message || 'OTP generated.');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = verifyAccountOtp(otpInput);
    if (!res.ok) {
      setError(res.error || 'OTP verification failed.');
      return;
    }
    setOtpInput('');
    setPassword('');
    setNotice(null);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = signInWithCredentials(phone, password);
    if (!res.ok) {
      setError(res.error || 'Incorrect credentials.');
      return;
    }
    setPassword('');
    setNotice(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account Sign In, Sign Up & OTP Verification"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.58)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 50
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 480,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={19} color="var(--accent-primary)" />
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
              {mode === 'signup' ? 'Create Account (Password + OTP)' : 'Sign In to Existing Account'}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close auth modal"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`pill ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
          >
            <UserPlus size={13} style={{ marginRight: 4 }} />
            Create Account
          </button>
          <button
            type="button"
            className={`pill ${mode === 'signin' ? 'active' : ''}`}
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
          >
            <LogIn size={13} style={{ marginRight: 4 }} />
            Sign In
          </button>
        </div>

        {user.otpVerified && (
          <div
            style={{
              fontSize: 12,
              color: 'var(--accent-success)',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <BadgeCheck size={15} />
            <span>
              Active Verified Account: <strong>{user.name}</strong> ({user.bloodGroup}, {user.phone})
            </span>
          </div>
        )}

        {mode === 'signup' ? (
          <>
            <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                <span>Full Name</span>
                <input
                  type="text"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                <span>Mobile Number</span>
                <input
                  type="tel"
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                <span>Account Password (min 6 characters)</span>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create password"
                />
              </label>

              <div className="grid-two" style={{ gap: 10 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                  <span>City</span>
                  <input
                    type="text"
                    className="input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                  <span>Blood Group</span>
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
                </label>
              </div>

              <button type="submit" className="btn btn-primary">
                <KeyRound size={15} />
                <span>Send 6-Digit OTP</span>
              </button>
            </form>

            {pendingOtpCode && (
              <form
                onSubmit={handleVerifyOtp}
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                  <span>Enter 6-Digit OTP</span>
                  <input
                    type="text"
                    className="input"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="6-digit code"
                  />
                </label>
                <button type="submit" className="btn btn-secondary">
                  Verify OTP &amp; Create Verified Account
                </button>
              </form>
            )}
          </>
        ) : (
          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
              <span>Registered Mobile Number</span>
              <input
                type="tel"
                className="input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 301 7745120"
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
              <span>Password</span>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </label>

            <button type="submit" className="btn btn-primary">
              <Lock size={15} />
              <span>Sign In</span>
            </button>
          </form>
        )}

        {notice && (
          <div style={{ fontSize: 12, color: 'var(--accent-success)', fontWeight: 600 }}>{notice}</div>
        )}
        {error && (
          <div style={{ fontSize: 12, color: 'var(--accent-primary)', fontWeight: 600 }}>{error}</div>
        )}
      </div>
    </div>
  );
};
