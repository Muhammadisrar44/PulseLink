import React, { useMemo } from 'react';
import { Activity, Droplets, MapPin, PhoneCall, ShieldCheck, Video } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { formatContactLabel, getPrivacyCapabilities } from '../security/guard';
import { UrgencyLevel } from '../types/pulselink';

const URGENCY_OPTIONS: UrgencyLevel[] = ['Critical', 'Urgent', 'Scheduled'];

export const DispatchList: React.FC = () => {
  const {
    sortedCenters,
    selectedBloodGroup,
    urgencyLevel,
    setUrgencyLevel,
    openChatWithCenter,
    startCall
  } = usePulse();

  const totalAvailableUnits = useMemo(() => {
    return sortedCenters.reduce((sum, center) => {
      if (selectedBloodGroup === 'ALL') {
        const groupSum = Object.values(center.availableUnits).reduce(
          (acc, n) => acc + (n ?? 0),
          0
        );
        return sum + groupSum;
      }
      return sum + (center.availableUnits[selectedBloodGroup] ?? 0);
    }, 0);
  }, [sortedCenters, selectedBloodGroup]);

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        className="card"
        style={{
          padding: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={17} color="var(--accent-primary)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Live Dispatch Queue</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {sortedCenters.length} centers &bull; {totalAvailableUnits} units matching (
              {selectedBloodGroup === 'ALL' ? 'All Groups' : selectedBloodGroup})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {URGENCY_OPTIONS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`pill ${urgencyLevel === lvl ? 'active' : ''}`}
              onClick={() => setUrgencyLevel(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {sortedCenters.length === 0 ? (
        <div
          className="card"
          style={{ padding: 24, textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}
        >
          No blood banks match your current search or blood group filter.
        </div>
      ) : (
        <div className="grid-two" style={{ gap: 14 }}>
          {sortedCenters.map((center, index) => {
            const units =
              selectedBloodGroup === 'ALL'
                ? Object.values(center.availableUnits).reduce((acc, n) => acc + (n ?? 0), 0)
                : (center.availableUnits[selectedBloodGroup] ?? 0);

            const contactLabel = formatContactLabel(
              center.directPhone || center.phone,
              center.privacyMode,
              center.name
            );
            const caps = getPrivacyCapabilities(center.privacyMode);

            return (
              <article
                key={center.id}
                className="card"
                style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-neutral">#{index + 1}</span>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{center.name}</h3>
                      {center.verified && (
                        <span className="badge badge-green">
                          <ShieldCheck size={12} style={{ marginRight: 3 }} />
                          Verified
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                      <span className="badge badge-neutral">{center.category}</span>
                      {center.freeForNeedy && <span className="badge badge-blue">Needy Support</span>}
                      {center.hours24x7 && <span className="badge badge-neutral">24/7</span>}
                    </div>
                  </div>

                  <span className="badge badge-red">
                    <Droplets size={12} style={{ marginRight: 3 }} />
                    {units} units
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <MapPin size={13} />
                  <span>
                    {center.streetAddress}, {center.city}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 12,
                    color: 'var(--text-muted)',
                    paddingTop: 6,
                    borderTop: '1px solid var(--border-subtle)'
                  }}
                >
                  <span>{center.distanceKm ?? 0} km</span>
                  <span>~{center.etaMinutes ?? 0} min</span>
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Line: <strong>{contactLabel}</strong>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1, minWidth: 110 }}
                    onClick={() => openChatWithCenter(center.id)}
                  >
                    Coordinate
                  </button>

                  {caps.canCall && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => startCall(center, 'audio')}
                      aria-label={`Audio call ${center.name}`}
                    >
                      <PhoneCall size={14} />
                    </button>
                  )}

                  {caps.canVideo && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => startCall(center, 'video')}
                      aria-label={`Video call ${center.name}`}
                    >
                      <Video size={14} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
