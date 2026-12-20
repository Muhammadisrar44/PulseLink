import React from 'react';
import { Building2, Droplets, MapPin, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import { BloodCenter } from '../types/pulselink';
import { usePulse } from '../context/PulseContext';

interface BloodCenterCardProps {
  center: BloodCenter;
}

export const BloodCenterCard: React.FC<BloodCenterCardProps> = ({ center }) => {
  const { openChatWithCenter, triggerDispatchAlert } = usePulse();

  const handleRequestDispatch = () => {
    triggerDispatchAlert(
      `Blood Request: ${center.name}`,
      `Urgent blood bank coordination started for ${center.area}, ${center.city}.`
    );
    openChatWithCenter(center.id);
  };

  return (
    <article className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Building2 size={16} color="var(--accent-primary)" />
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{center.name}</h3>
            {center.verified && (
              <span className="badge badge-green">
                <ShieldCheck size={12} style={{ marginRight: 3 }} />
                Verified
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 4
            }}
          >
            <MapPin size={13} />
            <span>
              {center.address} ({center.city})
            </span>
          </div>
        </div>

        {center.urgentNeed && (
          <span className="badge badge-red">Urgent: {center.urgentNeed}</span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 12 }}>
        <Droplets size={13} color="var(--accent-primary)" />
        <span style={{ color: 'var(--text-secondary)' }}>Available:</span>
        {center.availableGroups.map((bg) => (
          <span key={bg} className="pill">
            {bg}
          </span>
        ))}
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
        <span>Hours: {center.hours}</span>
        {typeof center.distanceKm === 'number' && <span>{center.distanceKm} km away</span>}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
        <button
          type="button"
          className="btn btn-primary"
          style={{ flex: 1, minWidth: 120 }}
          onClick={handleRequestDispatch}
        >
          <MessageSquare size={14} />
          <span>Coordinate</span>
        </button>
        <a
          href={`tel:${center.phone}`}
          className="btn btn-secondary"
          style={{ textDecoration: 'none' }}
        >
          <Phone size={14} />
          <span>Call</span>
        </a>
      </div>
    </article>
  );
};
