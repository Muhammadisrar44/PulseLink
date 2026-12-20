import React, { useMemo, useState } from 'react';
import { Phone, PhoneOff, Send, Smile, UserPlus, Video } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { ALL_BLOOD_GROUPS } from '../data/seedData';
import { BloodGroup } from '../types/pulselink';

const CHAT_EMOJIS = ['👍', '🙏', '✅', '🚑', '🏥', '🩸', '📍', '⏱️', '📞', '🤝'];

export const CommHub: React.FC = () => {
  const {
    sortedCenters,
    activeThreadId,
    setActiveThreadId,
    messages,
    sendMessage,
    activeCall,
    startCall,
    endCall,
    friends,
    addFriend,
    statuses,
    publishStatus
  } = usePulse();

  const [draft, setDraft] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [statusInput, setStatusInput] = useState('');
  const [friendName, setFriendName] = useState('');
  const [friendPhone, setFriendPhone] = useState('');
  const [friendCity, setFriendCity] = useState('Sahiwal');
  const [friendGroup, setFriendGroup] = useState<BloodGroup>('O+');
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const activeCenter = useMemo(
    () => sortedCenters.find((c) => c.id === activeThreadId) ?? sortedCenters[0],
    [sortedCenters, activeThreadId]
  );

  const threadMessages = useMemo(
    () => messages.filter((m) => m.threadId === activeThreadId),
    [messages, activeThreadId]
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCenter) return;
    const res = sendMessage(activeCenter.id, draft);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Unable to send message.');
      return;
    }
    setErrorMsg(null);
    setDraft('');
    setShowEmojis(false);
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addFriend({
      name: friendName,
      phone: friendPhone,
      bloodGroup: friendGroup,
      city: friendCity
    });
    if (!res.ok) {
      setSocialNotice(res.error ?? 'Could not add friend.');
      return;
    }
    setSocialNotice('Friend added to your network.');
    setFriendName('');
    setFriendPhone('');
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = publishStatus(statusInput);
    if (!res.ok) {
      setSocialNotice(res.error ?? 'Could not post status.');
      return;
    }
    setSocialNotice('Status update published.');
    setStatusInput('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="grid-two" style={{ gridTemplateColumns: 'minmax(230px, 320px) minmax(0, 1fr)' }}>
        <aside className="card" style={{ padding: 12, maxHeight: 560, overflowY: 'auto' }}>
          <h2 style={{ margin: '4px 6px 12px', fontSize: 15, fontWeight: 700 }}>Chats & Desks</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sortedCenters.map((center) => {
              const selected = center.id === activeThreadId;
              return (
                <button
                  key={center.id}
                  type="button"
                  onClick={() => setActiveThreadId(center.id)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid',
                    borderColor: selected ? 'var(--text-primary)' : 'var(--border-subtle)',
                    background: selected ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {center.name.split('(')[0].trim()}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {center.city} &bull; {center.distanceKm ?? 0} km
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 560, overflow: 'hidden' }}>
          {activeCenter && (
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap'
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{activeCenter.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Privacy: {activeCenter.privacyMode.toUpperCase()} &bull; {activeCenter.verifiedScreening}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => startCall(activeCenter, 'audio')}
                >
                  <Phone size={15} />
                  <span>Audio Call</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => startCall(activeCenter, 'video')}
                >
                  <Video size={15} />
                  <span>Video Call</span>
                </button>
              </div>
            </div>
          )}

          {activeCall && (
            <div
              style={{
                padding: '10px 16px',
                background: '#111827',
                color: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12
              }}
            >
              <div>
                <strong>
                  {activeCall.mode === 'video' ? 'Video Call' : 'Audio Call'}
                </strong>{' '}
                — {activeCall.centerName} ({activeCall.status}) &bull; {activeCall.maskedLine}
              </div>
              <button
                type="button"
                className="btn"
                style={{ background: '#b91c1c', color: '#fff', padding: '5px 10px' }}
                onClick={endCall}
              >
                <PhoneOff size={14} />
                <span>End</span>
              </button>
            </div>
          )}

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              background: 'var(--bg-app)'
            }}
          >
            {threadMessages.map((msg) => {
              const mine = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    background: mine ? '#111827' : '#ffffff',
                    color: mine ? '#ffffff' : 'var(--text-primary)',
                    border: mine ? 'none' : '1px solid var(--border-subtle)',
                    borderRadius: 12,
                    padding: '9px 12px'
                  }}
                >
                  <div style={{ fontSize: 11, opacity: 0.72, marginBottom: 3 }}>
                    {msg.senderLabel}
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.45 }}>{msg.text}</div>
                  <div style={{ fontSize: 10, opacity: 0.65, marginTop: 4, textAlign: 'right' }}>
                    {msg.timestamp} &bull; {msg.status}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSend}
            style={{
              padding: 12,
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)'
            }}
          >
            {showEmojis && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {CHAT_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    className="pill"
                    onClick={() => setDraft((prev) => prev + em)}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            {errorMsg && (
              <div style={{ fontSize: 12, color: 'var(--accent-primary)', marginBottom: 6 }}>
                {errorMsg}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0 10px' }}
                onClick={() => setShowEmojis((v) => !v)}
                aria-label="Toggle emoji picker"
              >
                <Smile size={16} />
              </button>
              <input
                type="text"
                className="input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type message or select emoji..."
              />
              <button type="submit" className="btn btn-primary">
                <Send size={15} />
                <span>Send</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="grid-two">
        <div className="card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700 }}>
            Status Updates & Help Board
          </h3>
          <form onSubmit={handleStatusSubmit} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input
              type="text"
              className="input"
              value={statusInput}
              onChange={(e) => setStatusInput(e.target.value)}
              placeholder="Share availability or urgent blood request update..."
            />
            <button type="submit" className="btn btn-secondary">
              Post
            </button>
          </form>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {statuses.map((st) => (
              <div
                key={st.id}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-app)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <strong>{st.author}</strong>
                  <span className="badge badge-red">{st.bloodGroup}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {st.note}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                  {st.createdAt}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700 }}>
            Friends & Donor Circle ({friends.length})
          </h3>
          {socialNotice && (
            <div
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                background: 'var(--accent-info-soft)',
                color: 'var(--accent-info)',
                fontSize: 12,
                marginBottom: 10
              }}
            >
              {socialNotice}
            </div>
          )}
          <form onSubmit={handleAddFriend} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
            <div className="grid-two" style={{ gap: 8 }}>
              <input
                type="text"
                className="input"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value.replace(/[^A-Za-z\s]/g, ''))}
                placeholder="Friend Name"
              />
              <input
                type="tel"
                className="input"
                value={friendPhone}
                onChange={(e) => setFriendPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="03XXXXXXXXX"
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <select
                className="select"
                value={friendGroup}
                onChange={(e) => setFriendGroup(e.target.value as BloodGroup)}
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
                value={friendCity}
                onChange={(e) => setFriendCity(e.target.value)}
                placeholder="City"
              />
              <button type="submit" className="btn btn-primary">
                <UserPlus size={14} />
                <span>Add</span>
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {friends.map((fr) => (
              <div
                key={fr.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{fr.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {fr.city} &bull; {fr.phone}
                  </div>
                </div>
                <span className="badge badge-green">{fr.bloodGroup}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};