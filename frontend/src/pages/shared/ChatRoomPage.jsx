import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/StatusMessage';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

function ChatRoomPage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRooms = async () => {
      setLoading(true);
      try {
        const res = await api.get('/chat/rooms');
        const list = res.data.rooms || [];
        setRooms(list);
        if (list.length > 0) {
          setActiveRoomId(list[0]._id);
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load class chat rooms.');
        setLoading(false);
      }
    };
    loadRooms();
  }, []);

  const fetchMessages = async (roomId) => {
    if (!roomId) return;
    try {
      const res = await api.get(`/chat/${roomId}`);
      setMessages(res.data.messages || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!activeRoomId) return;
    setLoading(true);
    fetchMessages(activeRoomId);

    const interval = setInterval(() => {
      fetchMessages(activeRoomId);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeRoomId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeRoomId) return;

    setSending(true);
    setError('');
    try {
      const res = await api.post(`/chat/${activeRoomId}`, { message: text.trim() });
      setMessages((prev) => [...prev, res.data.chatMessage]);
      setText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const activeRoom = rooms.find((r) => r._id === activeRoomId);

  return (
    <DashboardLayout title="Class Teacher & Parent Chat">
      <div className="page-header">
        <h1>Class Communication Room</h1>
        {activeRoomId && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fetchMessages(activeRoomId)}
          >
            Refresh Messages
          </button>
        )}
      </div>

      <ErrorAlert message={error} />

      {rooms.length === 0 && !loading ? (
        <EmptyState message="No class chat rooms available for your account yet." />
      ) : (
        <>
          <section className="card">
            <div className="form-grid" style={{ alignItems: 'end' }}>
              <div className="form-group">
                <label htmlFor="chat-room-select">Class Room</label>
                <select
                  id="chat-room-select"
                  className="select"
                  value={activeRoomId}
                  onChange={(e) => setActiveRoomId(e.target.value)}
                >
                  {rooms.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name} ({r.ageGroup})
                    </option>
                  ))}
                </select>
              </div>
              {activeRoom && (
                <div>
                  <small style={{ color: 'var(--color-muted)' }}>
                    Teachers:{' '}
                    {activeRoom.teachers?.length
                      ? activeRoom.teachers.map((t) => t.name).join(', ')
                      : 'Unassigned'}
                  </small>
                </div>
              )}
            </div>
          </section>

          <section
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              minHeight: 360,
            }}
          >
            <div
              style={{
                flex: 1,
                maxHeight: 380,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                paddingRight: '0.25rem',
              }}
            >
              {loading ? (
                <LoadingState message="Loading messages..." />
              ) : messages.length === 0 ? (
                <p className="empty-state">No messages yet. Start the conversation below!</p>
              ) : (
                messages.map((m) => {
                  const isMine = (m.senderId?._id || m.senderId) === user?.id;
                  return (
                    <div
                      key={m._id}
                      style={{
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        maxWidth: '78%',
                        background: isMine ? 'var(--color-primary-soft)' : 'var(--color-surface-alt)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '10px',
                        padding: '0.65rem 0.9rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          alignItems: 'center',
                          marginBottom: '0.25rem',
                          fontSize: '0.8rem',
                        }}
                      >
                        <strong>{m.senderId?.name || 'User'}</strong>
                        <span className="badge badge-info">{m.senderRole}</span>
                        <span style={{ color: 'var(--color-muted)' }}>
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p>{m.message}</p>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.9rem' }}
            >
              <input
                className="input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a message to the class..."
                aria-label="Chat message"
              />
              <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()}>
                {sending ? 'Sending...' : 'Send'}
              </button>
            </form>
          </section>
        </>
      )}
    </DashboardLayout>
  );
}

export default ChatRoomPage;
