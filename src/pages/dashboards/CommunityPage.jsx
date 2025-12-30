import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import './Dashboard.css'

export default function CommunityPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('conversations')
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [supportGroups, setSupportGroups] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messageText, setMessageText] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)

  const refreshConversations = () => {
    if (!user?.email) {
      setConversations([])
      return
    }
    fetch(`/api/communication/conversations?currentUserEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setConversations)
      .catch(() => setConversations([]))
  }

  const [availableUsers, setAvailableUsers] = useState([])

  const refreshAvailableUsers = () => {
    if (!user?.email) {
      setAvailableUsers([])
      return
    }
    fetch(`/api/communication/available-users?currentUserEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setAvailableUsers)
      .catch(() => setAvailableUsers([]))
  }

  const refreshMessages = () => {
    if (!user?.email) {
      setMessages([])
      return
    }
    fetch(`/api/communication/messages?currentUserEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setMessages)
      .catch(() => setMessages([]))
  }

  const refreshSupportGroups = () => {
    fetch('/api/community/threads').then((r) => r.json()).then(setSupportGroups).catch(() => setSupportGroups([]))
  }

  useEffect(() => {
    if (activeTab === 'conversations') {
      refreshConversations()
      refreshAvailableUsers()

      // Auto-refresh conversations every 5 seconds
      const interval = setInterval(() => {
        refreshConversations()
        // Also refresh messages if a conversation is selected
        if (selectedConversation?.id) {
          const currentScroll = document.getElementById('messages-container')?.scrollTop
          const isScrolledToBottom = document.getElementById('messages-container')
            ? Math.abs(document.getElementById('messages-container').scrollHeight - document.getElementById('messages-container').scrollTop - document.getElementById('messages-container').clientHeight) < 100
            : true

          fetch(`/api/chat/rooms/${selectedConversation.id}/messages`)
            .then((r) => r.json())
            .then((msgs) => {
              setSelectedConversation(prev => prev ? { ...prev, messages: msgs || [] } : null)

              // Auto-scroll only if user was at bottom
              if (isScrolledToBottom) {
                setTimeout(() => {
                  const container = document.getElementById('messages-container')
                  if (container) {
                    container.scrollTop = container.scrollHeight
                  }
                }, 100)
              }
            })
            .catch(() => { })
        }
      }, 5000)

      return () => clearInterval(interval)
    }
    if (activeTab === 'messages') refreshMessages()
    if (activeTab === 'support-groups') refreshSupportGroups()
  }, [activeTab, user?.email, selectedConversation?.id])

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    const diffWeeks = Math.floor(diffDays / 7)

    if (diffMins < 60) return `منذ ${diffMins} دقيقة`
    if (diffHours < 24) return `منذ ${diffHours} ساعة`
    if (diffDays < 7) return `منذ ${diffDays} يوم`
    if (diffWeeks < 4) return `منذ ${diffWeeks} أسبوع`
    return `منذ ${Math.floor(diffDays / 30)} شهر`
  }

  const getInitials = (name) => {
    if (!name) return '?'
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase().replace(/[^A-Z]/g, '')
    }
    return name.substring(0, 2).toUpperCase().replace(/[^A-Z]/g, '') || '?'
  }

  const getAvatarColor = (name) => {
    if (!name) return 'var(--primary)'
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    ]
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return colors[hash % colors.length]
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!selectedConversation || !messageText.trim() || !user?.email || sendingMessage) return

    const textToSend = messageText.trim()
    setMessageText('') // Clear input immediately for better UX
    setSendingMessage(true)

    try {
      const response = await fetch(`/api/chat/rooms/${selectedConversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSend,
          from: user.name || user.email || 'المستخدم',
          senderEmail: user.email
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'فشل في إرسال الرسالة' }))
        alert(`❌ ${errorData.error || 'فشل في إرسال الرسالة'}`)
        setMessageText(textToSend) // Restore message if failed
        return
      }

      await response.json()

      // Refresh messages for the selected conversation
      if (selectedConversation.id) {
        const msgs = await fetch(`/api/chat/rooms/${selectedConversation.id}/messages`).then((r) => r.json()).catch(() => [])
        setSelectedConversation({ ...selectedConversation, messages: msgs || [] })

        // Scroll to bottom after message is sent
        setTimeout(() => {
          const container = document.getElementById('messages-container')
          if (container) {
            container.scrollTop = container.scrollHeight
          }
        }, 100)
      }

      // Refresh conversations to update last message
      refreshConversations()
    } catch (err) {
      console.error('Failed to send message:', err)
      alert(`❌ حدث خطأ أثناء إرسال الرسالة: ${err.message || 'خطأ غير معروف'}`)
      setMessageText(textToSend) // Restore message if failed
    } finally {
      setSendingMessage(false)
    }
  }

  const startConversation = async (otherUserEmail) => {
    if (!user?.email || !otherUserEmail) return

    try {
      // Check if room already exists (case-insensitive comparison)
      const existingRooms = await fetch('/api/chat/rooms').then(r => r.json()).catch(() => [])
      const existingRoom = existingRooms.find(room => {
        if (!room.participants || room.participants.length !== 2) return false
        const participants = room.participants.map(p => p.toLowerCase())
        return participants.includes(user.email.toLowerCase()) &&
          participants.includes(otherUserEmail.toLowerCase())
      })

      if (existingRoom) {
        const msgs = await fetch(`/api/chat/rooms/${existingRoom.id}/messages`).then((r) => r.json()).catch(() => [])
        const otherUser = availableUsers.find(u => u.email.toLowerCase() === otherUserEmail.toLowerCase()) || getUserInfo(otherUserEmail)
        setSelectedConversation({
          ...existingRoom,
          ...otherUser,
          messages: msgs || []
        })
        refreshConversations()
        return
      }

      // Create new room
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
      const otherUser = availableUsers.find(u => u.email.toLowerCase() === otherUserEmail.toLowerCase()) || getUserInfo(otherUserEmail)
      setSelectedConversation({
        ...newRoom,
        ...otherUser,
        messages: []
      })
      refreshConversations()
    } catch (error) {
      console.error('Failed to start conversation:', error)
      alert(`❌ حدث خطأ أثناء بدء المحادثة: ${error.message || 'خطأ غير معروف'}`)
    }
  }

  const getUserInfo = (email) => {
    const found = availableUsers.find(u => u.email === email)
    if (found) return found
    return {
      name: email.split('@')[0],
      role: 'مستخدم',
      avatar: email.substring(0, 2).toUpperCase(),
      email: email
    }
  }

  const openConversation = async (conv) => {
    try {
      // If it's a real room, fetch messages
      const response = await fetch(`/api/chat/rooms/${conv.id}/messages`)
      if (response.ok) {
        const msgs = await response.json()
        setSelectedConversation({ ...conv, messages: msgs || [] })

        // Scroll to bottom when opening conversation
        setTimeout(() => {
          const container = document.getElementById('messages-container')
          if (container) {
            container.scrollTop = container.scrollHeight
          }
        }, 100)
      } else {
        setSelectedConversation({ ...conv, messages: [] })
      }
    } catch (error) {
      console.error('Failed to open conversation:', error)
      setSelectedConversation({ ...conv, messages: [] })
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div className="dashboard-header">
        <h1 className="dashboard-title">التواصل</h1>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 24,
        marginBottom: 24,
        borderBottom: '2px solid rgba(255, 255, 255, 0.2)',
        paddingBottom: 4
      }}>
        <button
          onClick={() => setActiveTab('conversations')}
          style={{
            padding: '12px 0',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'conversations' ? '3px solid white' : '3px solid transparent',
            color: activeTab === 'conversations' ? 'white' : 'rgba(255, 255, 255, 0.7)',
            fontWeight: activeTab === 'conversations' ? 600 : 400,
            cursor: 'pointer',
            fontSize: 15,
            textShadow: activeTab === 'conversations' ? '0 1px 3px rgba(0, 0, 0, 0.3)' : 'none',
            transition: 'all 0.3s ease'
          }}
        >
          المحادثات
        </button>
        <button
          onClick={() => setActiveTab('messages')}
          style={{
            padding: '12px 0',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'messages' ? '3px solid white' : '3px solid transparent',
            color: activeTab === 'messages' ? 'white' : 'rgba(255, 255, 255, 0.7)',
            fontWeight: activeTab === 'messages' ? 600 : 400,
            cursor: 'pointer',
            fontSize: 15,
            textShadow: activeTab === 'messages' ? '0 1px 3px rgba(0, 0, 0, 0.3)' : 'none',
            transition: 'all 0.3s ease'
          }}
        >
          الرسائل
        </button>
        <button
          onClick={() => setActiveTab('support-groups')}
          style={{
            padding: '12px 0',
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'support-groups' ? '3px solid white' : '3px solid transparent',
            color: activeTab === 'support-groups' ? 'white' : 'rgba(255, 255, 255, 0.7)',
            fontWeight: activeTab === 'support-groups' ? 600 : 400,
            cursor: 'pointer',
            fontSize: 15,
            textShadow: activeTab === 'support-groups' ? '0 1px 3px rgba(0, 0, 0, 0.3)' : 'none',
            transition: 'all 0.3s ease'
          }}
        >
          مجموعات الدعم
        </button>
      </div>

      {activeTab === 'conversations' && (
        <div style={{ display: 'grid', gridTemplateColumns: selectedConversation ? '320px 1fr' : '1fr', gap: 24 }}>
          {/* Conversations List */}
          <div className="dashboard-card" style={{ padding: 0, maxHeight: 'calc(100vh - 200px)', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
            {/* Available Users Section */}
            {availableUsers.length > 0 && (
              <div style={{ padding: 20, borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: 'rgba(255, 255, 255, 0.9)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>ابدأ محادثة جديدة</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '150px', overflow: 'auto' }}>
                  {availableUsers
                    .filter(u => !conversations.some(c => c.email === u.email))
                    .slice(0, 5)
                    .map((user) => (
                      <div
                        key={user.email}
                        onClick={() => startConversation(user.email)}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          WebkitBackdropFilter: 'blur(10px)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                          e.currentTarget.style.transform = 'translateX(-4px)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                          e.currentTarget.style.transform = 'translateX(0)'
                        }}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: getAvatarColor(user.name || user.email || 'مستخدم'),
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 600,
                            flexShrink: 0
                          }}
                        >
                          {user.avatar || getInitials(user.name || user.email || 'مستخدم')}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'white', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                            {user.name || user.email?.split('@')[0] || 'مستخدم'}
                          </div>
                          <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.7)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                            {user.role === 'patient' ? 'مريض' :
                              user.role === 'doctor' ? 'طبيب' :
                                user.role === 'nutritionist' ? 'أخصائي تغذية' :
                                  user.role === 'coach' ? 'كوتش' :
                                    user.role === 'admin' ? 'مدير' :
                                      user.role || 'مستخدم'}
                          </div>
                        </div>
                        <div style={{ fontSize: 18, opacity: 0.8 }}>💬</div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Existing Conversations */}
            <div style={{ flex: 1, overflow: 'auto' }}>
              {conversations.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255, 255, 255, 0.7)' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
                  <div style={{ fontSize: 16, textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>لا توجد محادثات حالياً</div>
                  {availableUsers.length > 0 && (
                    <div style={{ fontSize: 13, marginTop: 8, opacity: 0.8, textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                      ابدأ محادثة من القائمة أعلاه
                    </div>
                  )}
                </div>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => openConversation(conv)}
                    style={{
                      padding: 16,
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                      cursor: 'pointer',
                      background: selectedConversation?.id === conv.id
                        ? 'rgba(255, 255, 255, 0.2)'
                        : 'transparent',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (selectedConversation?.id !== conv.id) {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                        e.currentTarget.style.transform = 'translateX(-4px)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedConversation?.id !== conv.id) {
                        e.currentTarget.style.background = 'transparent'
                        e.currentTarget.style.transform = 'translateX(0)'
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          background: conv.avatar ? 'var(--primary)' : getAvatarColor(conv.name || conv.email || 'مستخدم'),
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          fontWeight: 600,
                          flexShrink: 0
                        }}
                      >
                        {conv.avatar || getInitials(conv.name || conv.email || 'مستخدم')}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'white', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                          {conv.name || conv.email?.split('@')[0] || 'مستخدم'}
                        </div>
                        <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.7)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                          {conv.lastMessageTime ? `آخر رسالة: ${formatTimeAgo(conv.lastMessageTime)}` : 'لا توجد رسائل'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Conversation View */}
          {selectedConversation && (
            <div className="dashboard-card" style={{ padding: 0, display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 200px)', position: 'relative' }}>
              {/* Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.2)', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: selectedConversation.avatar ? 'var(--primary)' : getAvatarColor(selectedConversation.name || selectedConversation.email || 'مستخدم'),
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      fontWeight: 600
                    }}
                  >
                    {selectedConversation.avatar || getInitials(selectedConversation.name || selectedConversation.email || 'مستخدم')}
                  </div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: 'white', textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)' }}>
                      {selectedConversation.name || selectedConversation.email?.split('@')[0] || 'مستخدم'}
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.7)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                      {selectedConversation.role === 'patient' ? 'مريض' :
                        selectedConversation.role === 'doctor' ? 'طبيب' :
                          selectedConversation.role === 'nutritionist' ? 'أخصائي تغذية' :
                            selectedConversation.role === 'coach' ? 'كوتش' :
                              selectedConversation.role === 'admin' ? 'مدير' :
                                selectedConversation.role || 'مستخدم'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div
                id="messages-container"
                style={{
                  flex: 1,
                  overflow: 'auto',
                  padding: '20px',
                  background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 0%, transparent 100%)',
                  minHeight: 0
                }}
              >
                {selectedConversation.messages && selectedConversation.messages.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedConversation.messages.map((msg) => {
                      const isMyMessage = msg.senderEmail?.toLowerCase() === user?.email?.toLowerCase() ||
                        (msg.from && (msg.from === user?.name || msg.from === user?.email || msg.from === 'المستخدم'))
                      return (
                        <div
                          key={msg.id || `${msg.ts}-${msg.text}`}
                          style={{
                            display: 'flex',
                            justifyContent: isMyMessage ? 'flex-end' : 'flex-start',
                            width: '100%'
                          }}
                        >
                          <div
                            style={{
                              padding: '12px 16px',
                              background: isMyMessage
                                ? 'rgba(255, 255, 255, 0.3)'
                                : 'rgba(255, 255, 255, 0.15)',
                              backdropFilter: 'blur(10px)',
                              WebkitBackdropFilter: 'blur(10px)',
                              color: 'white',
                              borderRadius: isMyMessage ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
                              maxWidth: '75%',
                              border: isMyMessage
                                ? '1px solid rgba(255, 255, 255, 0.3)'
                                : '1px solid rgba(255, 255, 255, 0.2)',
                              boxShadow: isMyMessage
                                ? '0 4px 15px rgba(0, 0, 0, 0.2)'
                                : '0 2px 8px rgba(0, 0, 0, 0.15)',
                              wordBreak: 'break-word',
                              position: 'relative',
                              textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
                            }}
                          >
                            {!isMyMessage && (
                              <div style={{
                                fontSize: '12px',
                                opacity: 0.9,
                                marginBottom: 4,
                                fontWeight: 600
                              }}>
                                {msg.from || msg.senderEmail?.split('@')[0] || 'مستخدم'}
                              </div>
                            )}
                            <div style={{
                              fontSize: '15px',
                              lineHeight: '1.4',
                              marginBottom: 4
                            }}>
                              {msg.text}
                            </div>
                            <div style={{
                              fontSize: '10px',
                              opacity: 0.7,
                              textAlign: isMyMessage ? 'left' : 'right',
                              marginTop: 4
                            }}>
                              {new Date(msg.ts).toLocaleTimeString('ar-SA', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255, 255, 255, 0.7)' }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
                    <div style={{ fontSize: 16, textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>ابدأ المحادثة</div>
                  </div>
                )}
              </div>

              {/* Message Input Area - Fixed at bottom like modern chat apps */}
              <div style={{
                padding: '12px 16px',
                borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                position: 'sticky',
                bottom: 0,
                zIndex: 10,
                boxShadow: '0 -2px 8px rgba(0,0,0,0.1)'
              }}>
                <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <div style={{
                    flex: 1,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    borderRadius: '24px',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    transition: 'all 0.3s ease',
                    padding: '0 12px'
                  }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)'
                      e.currentTarget.style.boxShadow = '0 0 0 4px rgba(255, 255, 255, 0.2)'
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                      e.currentTarget.style.boxShadow = 'none'
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
                    }}
                  >
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="اكتب رسالتك..."
                      style={{
                        flex: 1,
                        padding: '12px 8px',
                        border: 'none',
                        background: 'transparent',
                        fontSize: '15px',
                        outline: 'none',
                        color: 'white'
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && messageText.trim()) {
                          e.preventDefault()
                          sendMessage(e)
                        }
                      }}
                    />
                    {messageText.trim() && (
                      <div style={{
                        fontSize: '20px',
                        opacity: 0.6,
                        cursor: 'pointer',
                        padding: '4px'
                      }}
                        onClick={() => setMessageText('')}
                      >
                        ✕
                      </div>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={!messageText.trim() || sendingMessage}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: messageText.trim()
                        ? 'rgba(255, 255, 255, 0.3)'
                        : 'rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      color: 'white',
                      border: messageText.trim()
                        ? '1px solid rgba(255, 255, 255, 0.3)'
                        : '1px solid rgba(255, 255, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: messageText.trim() ? 'pointer' : 'not-allowed',
                      transition: 'all 0.3s ease',
                      boxShadow: messageText.trim() ? '0 4px 15px rgba(0, 0, 0, 0.2)' : 'none',
                      fontSize: '20px',
                      padding: 0,
                      textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
                    }}
                    onMouseEnter={(e) => {
                      if (messageText.trim()) {
                        e.target.style.transform = 'scale(1.05)'
                        e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)'
                        e.target.style.background = 'rgba(255, 255, 255, 0.4)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (messageText.trim()) {
                        e.target.style.transform = 'scale(1)'
                        e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)'
                        e.target.style.background = 'rgba(255, 255, 255, 0.3)'
                      }
                    }}
                  >
                    📤
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'messages' && (
        <div className="dashboard-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20, color: 'white', textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>الرسائل</h2>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255, 255, 255, 0.7)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📨</div>
              <div style={{ fontSize: 16, textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>لا توجد رسائل حالياً</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.map((msg) => (
                <div key={msg.id} style={{
                  padding: 16,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <strong style={{ color: 'white', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>{msg.from}</strong>
                    <span style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.7)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>{formatTimeAgo(msg.ts)}</span>
                  </div>
                  <div style={{ color: 'rgba(255, 255, 255, 0.9)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>{msg.text}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'support-groups' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24 }}>
          <div className="dashboard-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: 'white', textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)' }}>مجموعات الدعم</h3>
            {supportGroups.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'rgba(255, 255, 255, 0.7)' }}>
                لا توجد مجموعات
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {supportGroups.map((group) => (
                  <li
                    key={group.id}
                    style={{
                      padding: '12px 0',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
                      e.currentTarget.style.transform = 'translateX(-4px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.transform = 'translateX(0)'
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 4, color: 'white', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>{group.title}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.7)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>
                      {group.posts?.length || 0} مشاركة
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="dashboard-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16, color: 'white', textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)' }}>اختر مجموعة لعرض المشاركات</h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.8)', textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)' }}>اختر مجموعة من القائمة لعرض المناقشات والمشاركات</p>
          </div>
        </div>
      )}
    </div>
  )
}
