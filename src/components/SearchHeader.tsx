import React from 'react';
import { Menu, Search, ShieldAlert, X } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { ALL_BLOOD_GROUPS } from '../data/seedData';
import { BloodGroup } from '../types/pulselink';

export const SearchHeader: React.FC = () => {
  const {
    user,
    searchQuery,
    setSearchQuery,
    selectedBloodGroup,
    setSelectedBloodGroup,
    setSidebarOpen,
    triggerDispatchAlert
  } = usePulse();

  const handleEmergencyBroadcast = () => {
    const groupLabel = selectedBloodGroup === 'ALL' ? user.bloodGroup : selectedBloodGroup;
    triggerDispatchAlert(
      `Emergency ${groupLabel} Alert in ${user.city || 'Sahiwal'}`,
      `Broadcasting urgent ${groupLabel} blood requirement from ${user.name}.`
    );
  };

  return (
    <header
      className="card"
      style={{
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        gap: 10
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search
            size={15}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="input"
            style={{ paddingLeft: 32, paddingRight: searchQuery ? 32 : 12 }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search blood banks, cities, areas, or blood groups..."
          />
          {searchQuery && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 4 }}
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button type="button" className="btn btn-primary" onClick={handleEmergencyBroadcast}>
          <ShieldAlert size={15} />
          <span>SOS Broadcast</span>
        </button>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {(['ALL', ...ALL_BLOOD_GROUPS] as const).map((bg) => (
          <button
            key={bg}
            type="button"
            className={`pill ${selectedBloodGroup === bg ? 'active' : ''}`}
            onClick={() => setSelectedBloodGroup(bg as 'ALL' | BloodGroup)}
          >
            {bg === 'ALL' ? 'All Groups' : bg}
          </button>
        ))}
      </div>
    </header>
  );
};
