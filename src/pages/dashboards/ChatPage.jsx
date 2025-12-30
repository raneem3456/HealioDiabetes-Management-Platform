import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function ChatPage() {
  const { user } = useAuth()
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [availableUsers, setAvailableUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [messageText, setMessageText] = useState('')

  // Get user's conversations (only 2-participant rooms where user is a participant)
  const getUserConversations = () => {
    if (!user?.email) return []
    return rooms.filter(room => {
      if (!room.participants || room.participants.length !== 2) return false
      return room.participants.some(p => p.toLowerCase() === user.email.toLowerCase())
    })
  }

  // Get the other participant's email from a room
  const getOtherParticipant = (room) => {
    if (!user?.email || !room.participants) return null
    return room.participants.find(p => p.toLowerCase() !== user.email.toLowerCase())
  }

  // Get user info by email
  const getUserInfo = (email) => {
    const found = availableUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
    if (found) return found
    return {
      name: email.split('@')[0],
      role: 'مستخدم',
      email: email
    }
  }

  const refreshRooms = () => {
    if (!user?.email) {
      setRooms([])
      return
    }
    fetch(`/api/chat/rooms?userEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setRooms)
      .catch(() => setRooms([]))
  }

  const refreshUsers = () => {
    if (!user?.email) {
      setAvailableUsers([])
      return
    }
    fetch(`/api/communication/available-users?currentUserEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((users) => {
        // Filter out current user and only show other users
        const otherUsers = (users || []).filter(u => 
          u.email && u.email.toLowerCase() !== user?.email?.toLowerCase()
        )
        setAvailableUsers(otherUsers)
      })
      .catch(() => setAvailableUsers([]))
  }

  useEffect(() => {
    refreshRooms()
    refreshUsers()
    // Refresh rooms periodically
    const interval = setInterval(refreshRooms, 3000)
    return () => clearInterval(interval)
  }, [user?.email])

  const openRoom = async (room) => {
    setSelectedRoom(room)
    const msgs = await fetch(`/api/chat/rooms/${room.id}/messages`)
      .then((r) => r.json())
      .catch(() => [])
    setMessages(msgs || [])
    
    // Auto-scroll to bottom
    setTimeout(() => {
      const container = document.getElementById('messages-container')
      if (container) {
        container.scrollTop = container.scrollHeight
      }
    }, 100)
  }

  const startConversation = async (otherUserEmail) => {
    if (!user?.email || !otherUserEmail) return

    try {
      setLoading(true)
      
      // Check if room already exists
      const existingRooms = await fetch('/api/chat/rooms').then(r => r.json()).catch(() => [])
      const existingRoom = existingRooms.find(room => {
        if (!room.participants || room.participants.length !== 2) return false
        const participants = room.participants.map(p => p.toLowerCase())
        return participants.includes(user.email.toLowerCase()) &&
               participants.includes(otherUserEmail.toLowerCase())
      })

      if (existingRoom) {
        await openRoom(existingRoom)
        refreshRooms()
        return
      }

      // Create new room (one-on-one)
      const response = await fetch('/api/chat/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participants: [user.email, otherUserEmail]
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'فشل في إنشاء المحادثة' }))
        alert(`❌ ${errorData.error || 'فشل في إنشاء المحادثة'}`)
        return
      }

      const newRoom = await response.json()
      await openRoom(newRoom)
      refreshRooms()
    } catch (error) {
      console.error('Failed to start conversation:', error)
      alert(`❌ حدث خطأ أثناء بدء المحادثة: ${error.message || 'خطأ غير معروف'}`)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!selectedRoom || !messageText.trim()) return

    try {
      setLoading(true)
      const response = await fetch(`/api/chat/rooms/${selectedRoom.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: messageText.trim(),
          senderEmail: user.email
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'فشل في إرسال الرسالة' }))
        alert(`❌ ${errorData.error || 'فشل في إرسال الرسالة'}`)
        return
      }

      setMessageText('')
      // Refresh messages
      const msgs = await fetch(`/api/chat/rooms/${selectedRoom.id}/messages`)
        .then((r) => r.json())
        .catch(() => [])
      setMessages(msgs || [])
      
      // Auto-scroll to bottom
      setTimeout(() => {
        const container = document.getElementById('messages-container')
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      }, 100)
      
      refreshRooms()
    } catch (error) {
      console.error('Failed to send message:', error)
      alert(`❌ حدث خطأ أثناء إرسال الرسالة: ${error.message || 'خطأ غير معروف'}`)
    } finally {
      setLoading(false)
    }
  }

  const conversations = getUserConversations()

  return (
    <div style={{ direction: 'rtl', padding: '24px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>المحادثات</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: selectedRoom ? '320px 1fr' : '1fr', gap: 24 }}>
        {/* Conversations List */}
        <div className="surface-card" style={{ padding: 0, maxHeight: 'calc(100vh - 150px)', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          {/* Available Users Section */}
          {availableUsers.length > 0 && (
            <div style={{ padding: 16, borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--text)' }}>ابدأ محادثة جديدة</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '200px', overflow: 'auto' }}>
                {availableUsers
                  .filter(u => !conversations.some(c => {
                    const other = getOtherParticipant(c)
                    return other && other.toLowerCase() === u.email.toLowerCase()
                  }))
                  .slice(0, 5)
                  .map((otherUser) => (
                    <div
                      key={otherUser.email}
                      onClick={() => startConversation(otherUser.email)}
                      style={{
                        padding: 12,
                        borderRadius: 8,
                        border: '1px solid rgba(0,0,0,0.1)',
                        background: 'rgba(0,0,0,0.02)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0,0,0,0.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(0,0,0,0.02)'
                      }}
                    >
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: 14
                      }}>
                        {otherUser.name ? otherUser.name.charAt(0).toUpperCase() : otherUser.email.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {otherUser.name || otherUser.email.split('@')[0]}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {otherUser.role || 'مستخدم'}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Conversations List */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            <div style={{ padding: 16, borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>المحادثات</h3>
            </div>
            {conversations.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                <p>لا توجد محادثات بعد</p>
                <p style={{ fontSize: 12, marginTop: 8 }}>ابدأ محادثة جديدة من القائمة أعلاه</p>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {conversations.map((room) => {
                  const otherEmail = getOtherParticipant(room)
                  const otherUser = otherEmail ? getUserInfo(otherEmail) : null
                  const lastMessage = room.messages && room.messages.length > 0 
                    ? room.messages[room.messages.length - 1] 
                    : null
                  
                  return (
                    <li
                      key={room.id}
                      onClick={() => openRoom(room)}
                      style={{
                        padding: 16,
                        borderBottom: '1px solid rgba(0,0,0,0.05)',
                        cursor: 'pointer',
                        background: selectedRoom?.id === room.id ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (selectedRoom?.id !== room.id) {
                          e.currentTarget.style.background = 'rgba(0,0,0,0.02)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedRoom?.id !== room.id) {
                          e.currentTarget.style.background = 'transparent'
                        }
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 600,
                          fontSize: 16,
                          flexShrink: 0
                        }}>
                          {otherUser?.name ? otherUser.name.charAt(0).toUpperCase() : (otherEmail?.charAt(0).toUpperCase() || '?')}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {otherUser?.name || otherEmail?.split('@')[0] || 'مستخدم'}
                          </div>
                          {lastMessage && (
                            <div style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 4 }}>
                              {lastMessage.text}
                            </div>
                          )}
                        </div>
                        {lastMessage && (
                          <div style={{ fontSize: 10, color: 'var(--muted)', flexShrink: 0 }}>
                            {new Date(lastMessage.ts).toLocaleDateString('ar', { month: 'short', day: 'numeric' })}
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Chat Area */}
        {selectedRoom && (
          <div className="surface-card" style={{ padding: 0, display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 150px)' }}>
            {/* Chat Header */}
            {(() => {
              const otherEmail = getOtherParticipant(selectedRoom)
              const otherUser = otherEmail ? getUserInfo(otherEmail) : null
              return (
                <div style={{ padding: 16, borderBottom: '1px solid rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: 14
                  }}>
                    {otherUser?.name ? otherUser.name.charAt(0).toUpperCase() : (otherEmail?.charAt(0).toUpperCase() || '?')}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>
                      {otherUser?.name || otherEmail?.split('@')[0] || 'مستخدم'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {otherUser?.role || 'مستخدم'}
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Messages */}
            <div
              id="messages-container"
              style={{
                flex: 1,
                overflow: 'auto',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 12
              }}
            >
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>
                  <p>لا توجد رسائل بعد</p>
                  <p style={{ fontSize: 12, marginTop: 8 }}>ابدأ المحادثة بإرسال رسالة</p>
                </div>
              ) : (
                messages.map((m) => {
                  const isMyMessage = m.from && user?.email && m.from.toLowerCase() === user.email.toLowerCase()
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        justifyContent: isMyMessage ? 'flex-end' : 'flex-start',
                        marginBottom: 8
                      }}
                    >
                      <div style={{
                        maxWidth: '70%',
                        padding: '12px 16px',
                        borderRadius: 16,
                        background: isMyMessage
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'rgba(0,0,0,0.05)',
                        color: isMyMessage ? 'white' : 'var(--text)',
                        wordWrap: 'break-word'
                      }}>
                        {!isMyMessage && (
                          <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 4, fontWeight: 600 }}>
                            {m.from || 'مستخدم'}
                          </div>
                        )}
                        <div style={{ fontSize: 14, lineHeight: 1.5 }}>{m.text}</div>
                        <div style={{ fontSize: 10, opacity: 0.7, marginTop: 4, textAlign: 'left' }}>
                          {new Date(m.ts).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} style={{ padding: 16, borderTop: '1px solid rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <input
                  className="input"
                  name="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="اكتب رسالتك..."
                  required
                  disabled={loading}
                  style={{ flex: 1 }}
                />
                <button
                  className="submit-btn"
                  type="submit"
                  disabled={loading || !messageText.trim()}
                  style={{ minWidth: 100 }}
                >
                  {loading ? 'جاري الإرسال...' : 'إرسال'}
                </button>
              </div>
            </form>
          </div>
        )}

        {!selectedRoom && (
          <div className="surface-card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
            <p style={{ fontSize: 18, marginBottom: 8 }}>اختر محادثة لعرض الرسائل</p>
            <p style={{ fontSize: 14 }}>أو ابدأ محادثة جديدة من القائمة</p>
          </div>
        )}
      </div>
    </div>
  )
}
