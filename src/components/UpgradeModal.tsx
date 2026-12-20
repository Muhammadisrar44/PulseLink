import React, { useState } from 'react';
import { CheckCircle2, Crown, ShieldAlert, X } from 'lucide-react';
import { usePulse } from '../context/PulseContext';

export const UpgradeModal: React.FC = () => {
  const {
    user,
    upgradeModalOpen,
    setUpgradeModalOpen,
    activateProWithCriteria,
    setAuthModalOpen,
    setActiveSection,
    setActiveTab
  } = usePulse();

  const [donorCriteriaChecked, setDonorCriteriaChecked] = useState(false);
  const [cooldownChecked, setCooldownChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!upgradeModalOpen) return null;

  const meetsDonationCount = user.verifiedDonations >= 1;
  const meetsCooldown = user.lastDonationDaysAgo >= user.cooldownDaysRequired;

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = activateProWithCriteria({
      verifiedDonorCriteriaConfirmed: donorCriteriaChecked,
      medicalCooldownConfirmed: cooldownChecked
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Criteria not met.');
      return;
    }
    setErrorMsg(null);
  };

  const goToRewards = () => {
    setUpgradeModalOpen(false);
    setActiveSection('profile');
    setActiveTab('profile');
  };

  return (
    <div className="modal-overlay" onClick={() => setUpgradeModalOpen(false)}>
      <div
        className="modal-card"
        style={{ maxWidth: 560 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Crown size={18} color="var(--accent-primary)" />
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
              PulseLink Pro — Verified Donor Criteria
            </h2>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setUpgradeModalOpen(false)}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
          Pro access is not instant on click—it requires a verified account and real blood-bank-verified donation history.
        </p>

        <div
          className="card"
          style={{ padding: 12, marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}
        >
          <div>
            <strong>1. OTP Account Verification:</strong>{' '}
            {user.otpVerified ? 'Verified' : 'Not Verified'}
          </div>
          <div>
            <strong>2. Blood-Bank Verified Donations:</strong> {user.verifiedDonations} / 1 minimum
            required {meetsDonationCount ? '(Eligible)' : '(Not met yet)'}
          </div>
          <div>
            <strong>3. Donation Cooldown Window:</strong> {user.lastDonationDaysAgo} /{' '}
            {user.cooldownDaysRequired} days {meetsCooldown ? '(Clear)' : '(In cooldown)'}
          </div>
        </div>

        <form onSubmit={handleActivate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12 }}>
            <input
              type="checkbox"
              checked={donorCriteriaChecked}
              onChange={(e) => setDonorCriteriaChecked(e.target.checked)}
            />
            <span>
              I confirm my blood donation was completed at a blood bank/hospital with a valid slip code and not self-faked.
            </span>
          </label>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12 }}>
            <input
              type="checkbox"
              checked={cooldownChecked}
              onChange={(e) => setCooldownChecked(e.target.checked)}
            />
            <span>
              I confirm accurate donation dates and health eligibility for emergency donor dispatch.
            </span>
          </label>

          {errorMsg && (
            <div
              style={{
                fontSize: 12,
                color: 'var(--accent-primary)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <ShieldAlert size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {!user.otpVerified && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setUpgradeModalOpen(false);
                    setAuthModalOpen(true);
                  }}
                >
                  Verify OTP First
                </button>
              )}
              {!meetsDonationCount && (
                <button type="button" className="btn btn-ghost" onClick={goToRewards}>
                  Submit Donation Proof
                </button>
              )}
            </div>

            <button type="submit" className="btn btn-primary">
              <CheckCircle2 size={14} />
              <span>Validate &amp; Activate Pro</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
