import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function PatientAchievementsPage() {
  const { user } = useAuth()
  const [achievements, setAchievements] = useState([])

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/achievements?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setAchievements)
      .catch(() => setAchievements([]))
  }, [user?.email])

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>الإنجازات</h1>
      <div className="surface-card" style={{ padding: 24 }}>
        {achievements.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
            <div>لا توجد إنجازات حتى الآن</div>
            <div style={{ fontSize: 14, marginTop: 8 }}>استمر في متابعة صحتك!</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {achievements.map((ach, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(100,108,255,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: 48, marginBottom: 12 }}>{ach.icon || '🏆'}</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{ach.title}</h3>
                <div style={{ fontSize: 14, color: 'var(--text)', marginBottom: 8 }}>{ach.description}</div>
                {ach.date && (
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(ach.date).toLocaleDateString('ar-SA')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}



