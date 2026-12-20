import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ImagePlus,
  MessageSquare,
  PhoneCall,
  Search,
  Send,
  Smile,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';

const QUICK_EMOJIS = ['😀', '❤️', '🩸', '🙏', '👍', '🚑', '✅', '🔥'];

export const CommunicationsView: React.FC = () => {
  const {
    user,
    centers,
    donors,
    friends,
    friendRequests,
    messages,
    statuses,
    sendMessage,
    publishStatus,
    sendFriendRequest,
    respondFriendRequest,
    startCall
  } = usePulse();

  const [subTab, setSubTab] = useState<'chats' | 'status' | 'friends'>('chats');
  const [selectedRecipientId, setSelectedRecipientId] = useState<string>(
    centers[0]?.id || donors[0]?.id || 'center-1'
  );
  const [chatInput, setChatInput] = useState('');
  const [showEmojiBar, setShowEmojiBar] = useState(false);

  // Status / Story composer state (text + gallery photo/video + live camera)
  const [statusNote, setStatusNote] = useState('');
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<'image' | 'video' | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Facebook-style people search & friend requests
  const [peopleSearch, setPeopleSearch] = useState('');
  const [friendFeedback, setFriendFeedback] = useState<string | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const openLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera not available in this browser. You can upload from gallery.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError('Camera permission denied or no camera found. Use Gallery pick instead.');
    }
  };

  const capturePhotoFromCamera = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 360;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setMediaPreviewUrl(dataUrl);
      setMediaKind('image');
    }
    stopCameraStream();
  };

  const handleGalleryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    setMediaKind(kind);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishStatus = (e: React.FormEvent) => {
    e.preventDefault();
    const attachmentTag =
      mediaKind === 'video'
        ? ' [Video Story Attached]'
        : mediaKind === 'image'
          ? ' [Photo Story Attached]'
          : '';
    const finalText = `${statusNote.trim() || 'Available for urgent blood response.'}${attachmentTag}`;
    publishStatus(finalText);
    setStatusNote('');
    setMediaPreviewUrl(null);
    setMediaKind(null);
  };

  const activeCenter = centers.find((c) => c.id === selectedRecipientId);
  const activeDonor = donors.find((d) => d.id === selectedRecipientId);
  const activeFriend = friends.find((f) => f.id === selectedRecipientId);

  const activeChatTitle =
    activeCenter?.name || activeDonor?.name || activeFriend?.name || 'Coordinator Desk';

  const callTargetCenter = activeCenter ?? centers[0];

  const threadMessages = messages.filter(
    (m) => m.recipientId === selectedRecipientId || m.threadId === selectedRecipientId
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendMessage(selectedRecipientId, chatInput.trim());
    setChatInput('');
  };

  const filteredDonors = donors.filter((d) => {
    const q = peopleSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.city.toLowerCase().includes(q) ||
      d.area.toLowerCase().includes(q) ||
      d.bloodGroup.toLowerCase().includes(q)
    );
  });

  const pendingRequests = friendRequests.filter((r) => r.status === 'pending');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Clean WhatsApp + Social Navigation Bar */}
      <section className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Messages, Status &amp; Friends</h2>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Direct chat, audio/video calls, photo/video/camera status stories, and donor friend network.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill ${subTab === 'chats' ? 'active' : ''}`}
            onClick={() => setSubTab('chats')}
          >
            <MessageSquare size={13} style={{ marginRight: 4 }} />
            Chats &amp; Calls
          </button>
          <button
            type="button"
            className={`pill ${subTab === 'status' ? 'active' : ''}`}
            onClick={() => setSubTab('status')}
          >
            <Sparkles size={13} style={{ marginRight: 4 }} />
            Status ({statuses.length})
          </button>
          <button
            type="button"
            className={`pill ${subTab === 'friends' ? 'active' : ''}`}
            onClick={() => setSubTab('friends')}
          >
            <Users size={13} style={{ marginRight: 4 }} />
            Friends ({friends.length}) &bull; Requests ({pendingRequests.length})
          </button>
        </div>
      </section>

      {/* 1. WHATSAPP-STYLE CHATS + AUDIO/VIDEO CALL + EMOJIS */}
      {subTab === 'chats' && (
        <div className="grid-two" style={{ gap: 16, alignItems: 'start' }}>
          <section className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <strong style={{ fontSize: 13 }}>Conversations</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {centers.slice(0, 5).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`btn ${selectedRecipientId === c.id ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ justifyContent: 'space-between', textAlign: 'left' }}
                  onClick={() => setSelectedRecipientId(c.id)}
                >
                  <span>{c.name}</span>
                  <span style={{ fontSize: 11, opacity: 0.85 }}>{c.city}</span>
                </button>
              ))}
              {friends.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`btn ${selectedRecipientId === f.id ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ justifyContent: 'space-between', textAlign: 'left' }}
                  onClick={() => setSelectedRecipientId(f.id)}
                >
                  <span>{f.name} ({f.bloodGroup})</span>
                  <span style={{ fontSize: 11, opacity: 0.85 }}>{f.city}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                paddingBottom: 10,
                borderBottom: '1px solid var(--border-subtle)',
                flexWrap: 'wrap'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{activeChatTitle}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  Privacy: {user.privacyMode.toUpperCase()} &bull; Encrypted Thread
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {callTargetCenter && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => startCall(callTargetCenter, 'audio')}
                    >
                      <PhoneCall size={14} />
                      <span>Audio Call</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => startCall(callTargetCenter, 'video')}
                    >
                      <Video size={14} />
                      <span>Video Call</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div
              style={{
                minHeight: 210,
                maxHeight: 320,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                padding: 8,
                background: 'var(--bg-subtle)',
                borderRadius: 10
              }}
            >
              {threadMessages.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 'auto' }}>
                  Write a message below or start an audio/video call.
                </div>
              ) : (
                threadMessages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: m.isSelf ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      background: m.isSelf ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: m.isSelf ? '#fff' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 10,
                      padding: '8px 12px',
                      fontSize: 13
                    }}
                  >
                    <div>{m.text}</div>
                    <div style={{ fontSize: 10, opacity: 0.78, marginTop: 4 }}>{m.timestamp}</div>
                  </div>
                ))
              )}
            </div>

            {showEmojiBar && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    className="pill"
                    onClick={() => setChatInput((prev) => `${prev}${em}`)}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowEmojiBar((s) => !s)}
                aria-label="Toggle emoji picker"
              >
                <Smile size={16} />
              </button>
              <input
                type="text"
                className="input"
                style={{ flex: 1 }}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message..."
              />
              <button type="submit" className="btn btn-primary">
                <Send size={14} />
                <span>Send</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* 2. STATUS / STORY WITH GALLERY PICKER & LIVE CAMERA */}
      {subTab === 'status' && (
        <div className="grid-two" style={{ gap: 16, alignItems: 'start' }}>
          <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <strong style={{ fontSize: 14 }}>Create Status / Story (Text, Gallery &amp; Live Camera)</strong>

            <form onSubmit={handlePublishStatus} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <textarea
                rows={2}
                className="input"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Write your status update or blood availability note..."
              />

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                  <ImagePlus size={14} />
                  <span>Gallery Photo / Video</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    style={{ display: 'none' }}
                    onChange={handleGalleryFileChange}
                  />
                </label>

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={cameraOpen ? stopCameraStream : openLiveCamera}
                >
                  <Camera size={14} />
                  <span>{cameraOpen ? 'Stop Camera' : 'Live Camera'}</span>
                </button>
              </div>

              {cameraError && (
                <div style={{ fontSize: 12, color: 'var(--accent-primary)' }}>{cameraError}</div>
              )}

              {cameraOpen && (
                <div className="card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', maxHeight: 220, borderRadius: 8, background: '#000' }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-primary" onClick={capturePhotoFromCamera}>
                      Capture Live Photo
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={stopCameraStream}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {mediaPreviewUrl && (
                <div style={{ position: 'relative' }}>
                  {mediaKind === 'video' ? (
                    <video
                      src={mediaPreviewUrl}
                      controls
                      style={{ width: '100%', maxHeight: 220, borderRadius: 8 }}
                    />
                  ) : (
                    <img
                      src={mediaPreviewUrl}
                      alt="Selected status media"
                      style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 8 }}
                    />
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ position: 'absolute', top: 6, right: 6, background: 'var(--bg-surface)' }}
                    onClick={() => {
                      setMediaPreviewUrl(null);
                      setMediaKind(null);
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <button type="submit" className="btn btn-primary">
                <span>Post Status</span>
              </button>
            </form>
          </section>

          <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <strong style={{ fontSize: 14 }}>Recent Status Updates ({statuses.length})</strong>
            {statuses.map((st) => (
              <article
                key={st.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                  <span>
                    {st.author} ({st.bloodGroup}) &bull; {st.city}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{st.timestamp}</span>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 13 }}>{st.note}</p>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* 3. FACEBOOK-STYLE SEARCH, FRIEND REQUESTS & FRIENDS LIST */}
      {subTab === 'friends' && (
        <div className="grid-two" style={{ gap: 16, alignItems: 'start' }}>
          <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <strong style={{ fontSize: 14 }}>Find Donors &amp; Send Friend Request</strong>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="input"
                style={{ width: '100%', paddingLeft: 34 }}
                value={peopleSearch}
                onChange={(e) => setPeopleSearch(e.target.value)}
                placeholder="Search people by name, city, or blood group..."
              />
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
            </div>

            {friendFeedback && (
              <div style={{ fontSize: 12, color: 'var(--accent-success)', fontWeight: 600 }}>
                {friendFeedback}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredDonors.map((d) => {
                const alreadyFriend = friends.some(
                  (f) => f.name.toLowerCase() === d.name.toLowerCase() || f.phone === d.phone
                );
                return (
                  <div
                    key={d.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 10,
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      gap: 8
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        {d.name} <span className="badge badge-red">{d.bloodGroup}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                        {d.city} &bull; {d.area}
                      </div>
                    </div>

                    {alreadyFriend ? (
                      <span className="badge badge-green">Friends</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          const res = sendFriendRequest({
                            name: d.name,
                            phone: d.phone,
                            bloodGroup: d.bloodGroup,
                            city: d.city,
                            note: 'Connect for blood donor network'
                          });
                          setFriendFeedback(res.message || res.error || 'Request sent.');
                        }}
                      >
                        <UserPlus size={13} />
                        <span>Add Friend</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <strong style={{ fontSize: 14 }}>Friend Requests ({pendingRequests.length})</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {pendingRequests.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>No pending requests.</div>
                ) : (
                  pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>
                          {req.fromName} ({req.fromBloodGroup})
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          {req.fromCity} &bull; {req.note}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => respondFriendRequest(req.id, true)}
                        >
                          <Check size={13} />
                          <span>Accept</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => respondFriendRequest(req.id, false)}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
              <strong style={{ fontSize: 14 }}>Friends List ({friends.length})</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {friends.map((fr) => (
                  <div
                    key={fr.id}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 13
                    }}
                  >
                    <div>
                      <strong>{fr.name}</strong> &bull; {fr.bloodGroup}
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{fr.city}</div>
                    </div>
                    <span className="badge badge-green">
                      <UserCheck size={12} style={{ marginRight: 3 }} />
                      Connected
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
