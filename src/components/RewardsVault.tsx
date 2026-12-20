import React, { useState } from 'react';
import { Award, CheckCircle2, Crown, FileCheck2, Gift, ShieldCheck } from 'lucide-react';
import { usePulse } from '../context/PulseContext';

export const RewardsVault: React.FC = () => {
  const {
    user,
    centers,
    rewards,
    donationHistory,
    claimReward,
    submitDonationProof,
    verifyDonationRecord,
    setUpgradeModalOpen
  } = usePulse();

  const [centerId, setCenterId] = useState(centers[0]?.id || 'center-1');
  const [receiptCode, setReceiptCode] = useState('');
  const [donatedDate, setDonatedDate] = useState('2026-12-01');
  const [feedback, setFeedback] = useState<string | null>(null);

  const eligible = user.lastDonationDaysAgo >= user.cooldownDaysRequired;
  const daysRemaining = Math.max(0, user.cooldownDaysRequired - user.lastDonationDaysAgo);

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitDonationProof({ centerId, receiptCode, donatedDate });
    setFeedback(res.message ?? res.error ?? null);
    if (res.ok) setReceiptCode('');
  };

  const handleVerifyRecord = (id: string) => {
    const res = verifyDonationRecord(id);
    setFeedback(res.message ?? res.error ?? null);
  };

  const handleClaim = (rewardId: string) => {
    const res = claimReward(rewardId);
    setFeedback(res.message ?? res.error ?? null);
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        className="card"
        style={{
          padding: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Award size={20} color="var(--accent-primary)" />
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
              Verified Donation Proof &amp; Rewards Vault
            </h2>
            <span className="badge badge-blue">{user.points} PulsePoints</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <span className="badge badge-neutral">Verified Donations: {user.verifiedDonations}</span>
            <span className={`badge ${eligible ? 'badge-green' : 'badge-red'}`}>
              {eligible ? 'Eligible to Donate Now' : `Cooldown: ${daysRemaining} days left`}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setUpgradeModalOpen(true)}
        >
          <Crown size={14} />
          <span>{user.isPro ? 'Pro Active' : 'Check Pro Criteria'}</span>
        </button>
      </div>

      {/* Step 1: Submit Blood Bank Slip / Receipt Code */}
      <form
        onSubmit={handleSubmitProof}
        className="card"
        style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileCheck2 size={17} color="var(--accent-primary)" />
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
            Step 1: Submit Donation Slip for Blood Bank Verification
          </h3>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
          Points and Pro eligibility only unlock after the blood bank/coordinator verifies your donation slip—no fake self-claim.
        </p>

        <div className="grid-two" style={{ gap: 10 }}>
          <select
            className="select"
            value={centerId}
            onChange={(e) => setCenterId(e.target.value)}
          >
            {centers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.city})
              </option>
            ))}
          </select>

          <input
            type="text"
            className="input"
            value={receiptCode}
            onChange={(e) => setReceiptCode(e.target.value)}
            placeholder="Blood Bank Slip / Token # (e.g. SWL-2026-884)"
          />

          <input
            type="date"
            className="input"
            value={donatedDate}
            onChange={(e) => setDonatedDate(e.target.value)}
          />

          <button type="submit" className="btn btn-primary">
            Submit for Verification
          </button>
        </div>
      </form>

      {/* Step 2: Verification Queue */}
      {donationHistory.length > 0 && (
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>
            Donation Verification Ledger ({donationHistory.length})
          </h3>
          {donationHistory.map((rec) => (
            <div
              key={rec.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--bg-elevated)',
                flexWrap: 'wrap',
                fontSize: 12
              }}
            >
              <div>
                <strong>{rec.centerName}</strong> &bull; Slip: <code>{rec.receiptCode}</code> &bull;{' '}
                {rec.donatedDate} ({rec.bloodGroup})
              </div>

              {rec.status === 'verified' ? (
                <span className="badge badge-green">
                  <ShieldCheck size={12} style={{ marginRight: 3 }} />
                  Verified ({rec.verifiedBy})
                </span>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleVerifyRecord(rec.id)}
                >
                  Confirm Center Verification (+150 pts)
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {feedback && (
        <div
          className="card"
          style={{
            padding: 12,
            fontSize: 12,
            color: 'var(--accent-success)',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          <CheckCircle2 size={15} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid-two" style={{ gap: 14 }}>
        {rewards.map((item) => {
          const canAfford = user.points >= item.pointsCost;
          return (
            <article
              key={item.id}
              className="card"
              style={{
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap'
                  }}
                >
                  <span className="badge badge-neutral">{item.partnerType}</span>
                  <span className="badge badge-blue">{item.pointsCost} pts</span>
                </div>

                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>{item.summary}</p>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Perk: {item.realWorldPerk}
                </div>
              </div>

              <button
                type="button"
                className={item.claimed ? 'btn btn-ghost' : 'btn btn-primary'}
                disabled={item.claimed || !canAfford}
                onClick={() => handleClaim(item.id)}
              >
                <Gift size={14} />
                <span>
                  {item.claimed
                    ? 'Claimed'
                    : canAfford
                      ? 'Claim Reward'
                      : `Need ${item.pointsCost} pts`}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};
