import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Droplets,
  MapPin,
  MessageSquare,
  PhoneCall,
  Search
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { ALL_BLOOD_GROUPS } from '../data/seedData';
import { BloodGroup, UrgencyLevel } from '../types/pulselink';

export const DispatchView: React.FC = () => {
  const {
    sortedCenters,
    searchQuery,
    setSearchQuery,
    selectedBloodGroup,
    setSelectedBloodGroup,
    urgencyLevel,
    setUrgencyLevel,
    triggerDispatchAlert,
    openChatWithCenter,
    startCall
  } = usePulse();

  const [requestTitle, setRequestTitle] = useState('Urgent Blood Need');
  const [requestMessage, setRequestMessage] = useState(
    'Need compatible blood units for emergency patient care.'
  );
  const [requestGroup, setRequestGroup] = useState<BloodGroup>('O-');

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDispatchAlert(requestTitle, requestMessage, requestGroup);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Emergency Blood — Find Centers &amp; Send Urgent Alert
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
              Search hospitals, blood banks, PRCS centers, campuses, or cities and alert matching donors.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['Critical', 'Urgent', 'Scheduled'] as UrgencyLevel[]).map((lvl) => (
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

        <div style={{ position: 'relative' }}>
          <input
            type="text"
            className="input"
            style={{ width: '100%', paddingLeft: 36 }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hospital, blood bank, PRCS, school/campus, or city..."
          />
          <Search
            size={15}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill ${selectedBloodGroup === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedBloodGroup('ALL')}
          >
            All Groups
          </button>
          {ALL_BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              type="button"
              className={`pill ${selectedBloodGroup === bg ? 'active' : ''}`}
              onClick={() => setSelectedBloodGroup(bg)}
            >
              {bg}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleBroadcastSubmit}
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            alignItems: 'center',
            paddingTop: 6,
            borderTop: '1px solid var(--border-subtle)'
          }}
        >
          <input
            type="text"
            className="input"
            style={{ minWidth: 160 }}
            value={requestTitle}
            onChange={(e) => setRequestTitle(e.target.value)}
            placeholder="Alert title"
          />
          <select
            aria-label="Required Blood Group"
            className="select"
            value={requestGroup}
            onChange={(e) => setRequestGroup(e.target.value as BloodGroup)}
          >
            {ALL_BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="input"
            style={{ flex: 1, minWidth: 210 }}
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            placeholder="Hospital / patient emergency note"
          />
          <button type="submit" className="btn btn-primary">
            <AlertTriangle size={15} />
            <span>Send Urgent Alert</span>
          </button>
        </form>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            Hospitals, Blood Banks &amp; Help Centers ({sortedCenters.length})
          </h3>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Urgency: <strong>{urgencyLevel}</strong>
          </span>
        </div>

        <div className="grid-two" style={{ gap: 14 }}>
          {sortedCenters.map((center) => (
            <article
              key={center.id}
              className="card"
              style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <Building2 size={15} color="var(--accent-primary)" />
                    <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{center.name}</h4>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      marginTop: 3,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <MapPin size={12} />
                    <span>
                      {center.city} &bull; {center.area} &bull; {center.sector}
                    </span>
                  </div>
                </div>
                <span className="badge badge-green">{center.hours}</span>
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {center.streetAddress} &bull; {center.verifiedScreening}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {center.availableGroups.map((bg) => (
                  <span key={bg} className="badge badge-red">
                    <Droplets size={11} style={{ marginRight: 3 }} />
                    {bg}: {center.availableUnits[bg] ?? 0}
                  </span>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  paddingTop: 6,
                  borderTop: '1px solid var(--border-subtle)'
                }}
              >
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {center.distanceKm !== undefined ? `${center.distanceKm} km` : 'Nearby'}
                  {center.etaMinutes !== undefined ? ` • ~${center.etaMinutes} min` : ''}
                </span>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => startCall(center, 'audio')}
                  >
                    <PhoneCall size={14} />
                    <span>Call</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => openChatWithCenter(center.id)}
                  >
                    <MessageSquare size={14} />
                    <span>Message</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
