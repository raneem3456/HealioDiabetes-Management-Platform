import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function PatientMedicationsPage() {
  const { user } = useAuth()
  const [medications, setMedications] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/medications?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setMedications)
      .catch(() => setMedications([]))
  }, [user?.email])

  const addMedication = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      name: form.get('name'),
      dose: form.get('dose') || '',
      time: form.get('time'),
      frequency: form.get('frequency') || 'يومياً',
      patientEmail: user.email
    }

    try {
      const response = await fetch('/api/patient/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        // Try to parse JSON, but do not fail UI if body is empty/non-JSON
        await response.clone().json().catch(() => null)
        setShowModal(false)
        setToast('✅ تم إضافة الدواء بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/patient/medications?patientEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const medications = await refreshResponse.json()
          setMedications(medications || [])
        }
      }
    } catch (error) {
      console.error('Error adding medication:', error)
      setToast('❌ حدث خطأ أثناء إضافة الدواء')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const deleteMedication = async (id) => {
    if (!user?.email || !confirm('هل أنت متأكد من حذف هذا الدواء؟')) return
    try {
      const response = await fetch(`/api/patient/medications/${id}?patientEmail=${encodeURIComponent(user.email)}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setToast('✅ تم حذف الدواء بنجاح!')
        setTimeout(() => setToast(null), 3000)
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/patient/medications?patientEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const medications = await refreshResponse.json()
          setMedications(medications || [])
        }
      }
    } catch (error) {
      console.error('Error deleting medication:', error)
      setToast('❌ حدث خطأ أثناء حذف الدواء')
      setTimeout(() => setToast(null), 3000)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>الأدوية</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + إضافة دواء
        </button>
      </div>

      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '14px 24px',
            borderRadius: '10px',
            background: toast.includes('✅') ? '#10b981' : '#ef4444',
            color: 'white',
            fontWeight: 600,
            fontSize: '16px',
            zIndex: 9999,
            direction: 'rtl'
          }}
        >
          {toast}
        </div>
      )}

      <div className="surface-card" style={{ padding: 24 }}>
        {medications.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💊</div>
            <div>لا توجد أدوية</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {medications.map((med, i) => {
              const medTime = new Date(`2000-01-01T${med.time}`)
              const now = new Date()
              const medDateTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), medTime.getHours(), medTime.getMinutes())
              const isUpcoming = medDateTime > now && medDateTime <= new Date(now.getTime() + 2 * 60 * 60 * 1000)
              return (
                <div
                  key={med.id || i}
                  style={{
                    padding: '20px',
                    background: isUpcoming ? 'rgba(100,108,255,0.1)' : 'rgba(100,108,255,0.05)',
                    borderRadius: '12px',
                    border: isUpcoming ? '2px solid var(--primary)' : '1px solid var(--border)',
                    position: 'relative'
                  }}
                >
                  <div style={{ fontSize: 24, marginBottom: 12 }}>💊</div>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{med.name}</h3>
                  {med.dose && (
                    <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>الجرعة: {med.dose}</div>
                  )}
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                    الوقت: {medTime.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  {med.frequency && (
                    <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 12 }}>التكرار: {med.frequency}</div>
                  )}
                  {isUpcoming && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      fontSize: '10px',
                      color: 'var(--primary)',
                      background: 'rgba(100,108,255,0.1)',
                      padding: '4px 8px',
                      borderRadius: '4px'
                    }}>
                      قريباً
                    </div>
                  )}
                  <button
                    onClick={() => deleteMedication(med.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '18px',
                      padding: '4px 8px',
                      marginTop: 8
                    }}
                  >
                    حذف
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="surface-card"
            style={{
              width: '90%',
              maxWidth: 500,
              padding: 24,
              maxHeight: '90vh',
              overflow: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة دواء جديد</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={addMedication}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم الدواء</label>
                <input className="input" name="name" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="form-row">
                  <label>الجرعة (اختياري)</label>
                  <input className="input" name="dose" placeholder="مثلاً: 500mg" />
                </div>
                <div className="form-row">
                  <label>الوقت</label>
                  <input className="input" name="time" type="time" required />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>التكرار</label>
                <select className="select" name="frequency" defaultValue="يومياً">
                  <option value="يومياً">يومياً</option>
                  <option value="مرتين يومياً">مرتين يومياً</option>
                  <option value="ثلاث مرات يومياً">ثلاث مرات يومياً</option>
                  <option value="أسبوعياً">أسبوعياً</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}



