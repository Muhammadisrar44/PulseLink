import React, { useMemo, useState } from 'react';
import {
  Droplets,
  MapPin,
  MessageSquare,
  PhoneCall,
  Search,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { ALL_BLOOD_GROUPS, PAKISTAN_DONORS } from '../data/seedData';
import { BloodGroup } from '../types/pulselink';

export const DonorDirectoryView: React.FC = () => {
  const {
    user,
    friends,
    addFriend,
    openChatWithCenter,
    triggerDispatchAlert
  } = usePulse();

  const [query, setQuery] = useState('');
  const [bloodFilter, setBloodFilter] = useState<'ALL' | BloodGroup>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const cities = useMemo(() => {
    const list = Array.from(new Set(PAKISTAN_DONORS.map((d) => d.city)));
    return ['ALL', ...list];
  }, []);

  const filteredDonors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAKISTAN_DONORS.filter((donor) => {
      if (bloodFilter !== 'ALL' && donor.bloodGroup !== bloodFilter) return false;
      if (cityFilter !== 'ALL' && donor.city !== cityFilter) return false;
      if (onlyAvailable && !donor.available) return false;
      if (!q) return true;
      return (
        donor.name.toLowerCase().includes(q) ||
        donor.city.toLowerCase().includes(q) ||
        donor.area.toLowerCase().includes(q) ||
        donor.bloodGroup.toLowerCase().includes(q)
      );
    });
  }, [query, bloodFilter, cityFilter, onlyAvailable]);

  const handleSaveDonor = (donor: (typeof PAKISTAN_DONORS)[number]) => {
    const alreadySaved = friends.some(
      (f) => f.phone === donor.phone || f.name.toLowerCase() === donor.name.toLowerCase()
    );
    if (alreadySaved) {
      setFeedback(`${donor.name} is already in your Trusted Donor Circle.`);
      return;
    }
    const res = addFriend({
      name: donor.name,
      phone: donor.phone,
      bloodGroup: donor.bloodGroup,
      city: donor.city
    });
    setFeedback(
      res.ok
        ? `Added ${donor.name} (${donor.bloodGroup}) to your Trusted Donor Circle.`
        : (res.error ?? 'Could not save donor.')
    );
  };

  const handleRequestDonor = (donor: (typeof PAKISTAN_DONORS)[number]) => {
    triggerDispatchAlert(
      `Donor Request: ${donor.bloodGroup} in ${donor.city}`,
      `Notified coordinator for ${donor.name} (${donor.area}, ${donor.city}) regarding ${donor.bloodGroup} need.`
    );
    openChatWithCenter('center-1');
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Droplets size={18} color="var(--accent-primary)" />
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Verified Blood Donor Directory</h2>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Active location context: <strong>{user.city || 'Sahiwal'}</strong>
          </div>
        </div>

        <div className="grid-two" style={{ gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 32 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search donor by name, area, city, or blood group..."
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="select"
              style={{ width: 'auto', minWidth: 130 }}
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filter donors by city"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All Cities' : c}
                </option>
              ))}
            </select>

            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              <span>Available Now</span>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {(['ALL', ...ALL_BLOOD_GROUPS] as const).map((bg) => (
            <button
              key={bg}
              type="button"
              className={`pill ${bloodFilter === bg ? 'active' : ''}`}
              onClick={() => setBloodFilter(bg as 'ALL' | BloodGroup)}
            >
              {bg === 'ALL' ? 'All Groups' : bg}
            </button>
          ))}
        </div>

        {feedback && (
          <div style={{ fontSize: 12, color: 'var(--accent-success)', fontWeight: 600 }}>{feedback}</div>
        )}
      </div>

      {filteredDonors.length === 0 ? (
        <div className="card" style={{ padding: 24, textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
          No donors match the current filter criteria.
        </div>
      ) : (
        <div className="grid-two" style={{ gap: 14 }}>
          {filteredDonors.map((donor) => (
            <article
              key={donor.id}
              className="card"
              style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{donor.name}</h3>
                    {donor.verified && (
                      <span className="badge badge-green">
                        <ShieldCheck size={12} style={{ marginRight: 3 }} />
                        Verified
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} />
                    <span>
                      {donor.area}, {donor.city} &bull; {donor.donationsCount} donations
                    </span>
                  </div>
                </div>
                <span className="badge badge-red" style={{ fontSize: 13 }}>
                  {donor.bloodGroup}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  paddingTop: 6,
                  borderTop: '1px solid var(--border-subtle)'
                }}
              >
                <span>Status: {donor.available ? 'Available for Donation' : 'Recently Donated / Unavailable'}</span>
                <span>Last: {donor.lastDonation || 'N/A'}</span>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1, minWidth: 120 }}
                  onClick={() => handleRequestDonor(donor)}
                >
                  <MessageSquare size={14} />
                  <span>Coordinate</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleSaveDonor(donor)}
                >
                  <UserPlus size={14} />
                  <span>Save</span>
                </button>
                <a
                  href={`tel:${donor.phone}`}
                  className="btn btn-ghost"
                  aria-label={`Call ${donor.name}`}
                  style={{ textDecoration: 'none' }}
                >
                  <PhoneCall size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
