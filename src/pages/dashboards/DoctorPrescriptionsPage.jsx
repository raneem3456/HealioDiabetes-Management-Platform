import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function DoctorPrescriptionsPage() {
  const { user } = useAuth()
  const [prescriptions, setPrescriptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/doctor/prescriptions?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setPrescriptions)
      .catch(() => setPrescriptions([]))
  }, [user?.email])

  const submitPrescription = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      drug: form.get('drug'),
      dose: form.get('dose'),
      frequency: form.get('frequency'),
      duration: form.get('duration'),
      note: form.get('note') || '',
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/doctor/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم حفظ الوصفة بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        fetch(`/api/doctor/prescriptions?professionalEmail=${encodeURIComponent(user.email)}`)
          .then((r) => r.json())
          .then(setPrescriptions)
          .catch(() => {})
      } else {
        setToast('❌ حدث خطأ أثناء حفظ الوصفة')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error saving prescription:', error)
      setToast('❌ حدث خطأ أثناء حفظ الوصفة')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>الوصفات الطبية</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + وصفة جديدة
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
        {prescriptions.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💊</div>
            <div>لا توجد وصفات طبية</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
            {prescriptions.slice().reverse().map((rx, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(100,108,255,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{rx.drug}</h3>
                    <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                      الجرعة: {rx.dose}
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                      المريض: {rx.patientEmail}
                    </div>
                    {rx.note && (
                      <div style={{ fontSize: 13, color: 'var(--text)', marginTop: 8, padding: '8px', background: 'rgba(100,108,255,0.1)', borderRadius: '6px' }}>
                        {rx.note}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
                  {new Date(rx.ts).toLocaleString('ar-SA')}
                </div>
              </div>
            ))}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إنشاء وصفة طبية</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitPrescription}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم الدواء</label>
                <input className="input" name="drug" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الجرعة</label>
                <input className="input" name="dose" required placeholder="مثلاً: 500mg" />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>التكرار</label>
                <select className="select" name="frequency" required>
                  <option value="مرة واحدة يومياً">مرة واحدة يومياً</option>
                  <option value="مرتين يومياً">مرتين يومياً</option>
                  <option value="ثلاث مرات يومياً">ثلاث مرات يومياً</option>
                  <option value="أربع مرات يومياً">أربع مرات يومياً</option>
                  <option value="حسب الحاجة">حسب الحاجة</option>
                </select>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>المدة</label>
                <input className="input" name="duration" required placeholder="مثلاً: 30 يوم" />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="note" rows="3" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ الوصفة'}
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

