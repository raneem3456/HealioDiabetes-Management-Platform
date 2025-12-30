import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function Notifications({ onAccept }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [accepting, setAccepting] = useState(null)

  const loadNotifications = async () => {
    if (!user?.email) return
    setLoading(true)
    try {
      const res = await fetch(`/api/auth/notifications?professionalEmail=${encodeURIComponent(user.email)}`)
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      const data = await res.json()
      console.log('Notifications loaded:', data)
      setNotifications(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load notifications:', err)
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
    // Refresh every 30 seconds
    const interval = setInterval(loadNotifications, 30000)
    return () => clearInterval(interval)
  }, [user?.email])

  const handleAccept = async (patientEmail, patientName) => {
    if (!user?.email) return
    setAccepting(patientEmail)
    try {
      const res = await fetch('/api/auth/accept-patient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          professionalEmail: user.email,
          patientEmail
        })
      })
      if (res.ok) {
        await loadNotifications()
        // Wait a moment to ensure backend has fully saved the assignment
        await new Promise(resolve => setTimeout(resolve, 200))
        // Trigger a custom event to notify PatientsList to refresh
        window.dispatchEvent(new CustomEvent('patientAccepted', { 
          detail: { patientEmail, patientName } 
        }))
        if (onAccept) onAccept(patientEmail, patientName)
      } else {
        const data = await res.json()
        alert(data?.error || 'فشل قبول المريض')
      }
    } catch (error) {
      console.error('Error accepting patient:', error)
      alert('حدث خطأ أثناء قبول المريض')
    } finally {
      setAccepting(null)
    }
  }

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'الآن'
    if (minutes < 60) return `منذ ${minutes} دقيقة`
    if (hours < 24) return `منذ ${hours} ساعة`
    return `منذ ${days} يوم`
  }

  if (loading && notifications.length === 0) {
    return (
      <div className="surface-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px'
          }}>🔔</div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>الإشعارات</h3>
        </div>
        <div className="helper" style={{ textAlign: 'center', padding: '20px 0' }}>جاري التحميل...</div>
      </div>
    )
  }

  return (
    <div className="surface-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: notifications.length > 0
              ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)'
              : 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            boxShadow: notifications.length > 0 ? '0 4px 12px rgba(255,107,107,0.3)' : '0 4px 12px rgba(100,108,255,0.3)'
          }}>🔔</div>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>الإشعارات</h3>
            {notifications.length > 0 && (
              <div style={{
                fontSize: '12px',
                color: '#ff6b6b',
                fontWeight: 600,
                marginTop: 2
              }}>
                {notifications.length} إشعار جديد
              </div>
            )}
          </div>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={loadNotifications}
            style={{
              padding: '6px 12px',
              fontSize: '0.8rem',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              background: 'var(--surface)',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = 'var(--bg)'}
            onMouseLeave={(e) => e.target.style.background = 'var(--surface)'}
          >
            🔄 تحديث
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: 'var(--muted)',
          fontSize: '0.9rem'
        }}>
          <div style={{ fontSize: '32px', marginBottom: 8 }}>✨</div>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>لا توجد إشعارات جديدة</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
            سيظهر هنا إشعار عند تسجيل مريض جديد يريد الانضمام إليك
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.map((notif, idx) => (
            <div
              key={idx}
              style={{
                padding: 16,
                borderRadius: 12,
                background: 'linear-gradient(135deg, rgba(255,107,107,0.05) 0%, rgba(255,107,107,0.02) 100%)',
                border: '1px solid rgba(255,107,107,0.15)',
                transition: 'all 0.2s',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  flexShrink: 0
                }}>👤</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 600,
                    marginBottom: 6,
                    fontSize: '0.95rem',
                    color: 'var(--text)'
                  }}>
                    مريض جديد: {notif.patientName || notif.patientEmail}
                  </div>
                  <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--muted)',
                    marginBottom: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}>
                    <span>🕒</span>
                    <span>{getTimeAgo(notif.ts)}</span>
                  </div>
                  <button
                    onClick={() => handleAccept(notif.patientEmail, notif.patientName)}
                    disabled={accepting === notif.patientEmail}
                    style={{
                      padding: '8px 16px',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      background: accepting === notif.patientEmail
                        ? 'linear-gradient(135deg, #94a3b8 0%, #cbd5e1 100%)'
                        : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: '#fff',
                      border: 'none',
                      cursor: accepting === notif.patientEmail ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6
                    }}
                    onMouseEnter={(e) => {
                      if (accepting !== notif.patientEmail) {
                        e.target.style.transform = 'scale(1.05)'
                        e.target.style.boxShadow = '0 4px 12px rgba(16,185,129,0.3)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'scale(1)'
                      e.target.style.boxShadow = 'none'
                    }}
                  >
                    {accepting === notif.patientEmail ? '⏳ جاري القبول...' : '✓ قبول المريض'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

