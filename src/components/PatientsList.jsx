import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

const getDiabetesTypeLabel = (type) => {
  const types = {
    type1: 'النوع الأول',
    type2: 'النوع الثاني',
    gestational: 'سكري الحمل',
    prediabetes: 'ما قبل السكري',
    other: 'أخرى'
  }
  return types[type] || 'غير محدد'
}

const getDiabetesTypeColor = (type) => {
  const colors = {
    type1: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    type2: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    gestational: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
    prediabetes: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    other: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'
  }
  return colors[type] || colors.other
}

export default function PatientsList() {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(false)

  const loadPatients = async () => {
    if (!user?.email) return
    setLoading(true)
    try {
      const res = await fetch(`/api/auth/patients?professionalEmail=${encodeURIComponent(user.email)}`)
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      const data = await res.json()
      console.log('Patients loaded:', data)
      setPatients(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load patients:', err)
      setPatients([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
    
    // Listen for patient acceptance events
    const handlePatientAccepted = async () => {
      // Wait a bit to ensure backend has saved the data
      await new Promise(resolve => setTimeout(resolve, 300))
      loadPatients()
    }
    window.addEventListener('patientAccepted', handlePatientAccepted)
    
    return () => {
      window.removeEventListener('patientAccepted', handlePatientAccepted)
    }
  }, [user?.email])

  if (loading && patients.length === 0) {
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
          }}>👥</div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>قائمة المرضى</h3>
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
            background: 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            boxShadow: '0 4px 12px rgba(100,108,255,0.3)'
          }}>👥</div>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>قائمة المرضى</h3>
            {patients.length > 0 && (
              <div style={{
                fontSize: '12px',
                color: 'var(--muted)',
                marginTop: 2
              }}>
                {patients.length} مريض
              </div>
            )}
          </div>
        </div>
        <button
          onClick={loadPatients}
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
      </div>

      {patients.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: 'var(--muted)',
          fontSize: '0.9rem'
        }}>
          <div style={{ fontSize: '32px', marginBottom: 8 }}>📋</div>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>لا يوجد مرضى مسجلين حالياً</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
            سيظهر المرضى هنا بعد قبول طلباتهم من قسم الإشعارات
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {patients.map((patient, idx) => (
            <div
              key={idx}
              style={{
                padding: 16,
                borderRadius: 12,
                background: 'linear-gradient(135deg, rgba(100,108,255,0.05) 0%, rgba(100,108,255,0.02) 100%)',
                border: '1px solid rgba(100,108,255,0.15)',
                transition: 'all 0.2s',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'
                e.currentTarget.style.borderColor = 'rgba(100,108,255,0.3)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.borderColor = 'rgba(100,108,255,0.15)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(100,108,255,0.3)'
                }}>👤</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 600,
                    marginBottom: 6,
                    fontSize: '0.95rem',
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    {patient.name}
                  </div>
                  <div style={{
                    fontSize: '0.8rem',
                    color: 'var(--muted)',
                    marginBottom: 10,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    <span>📧</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {patient.email}
                    </span>
                  </div>

                  {patient.patientInfo && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                      {patient.patientInfo.diabetesType && (
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          background: getDiabetesTypeColor(patient.patientInfo.diabetesType),
                          color: '#fff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          🩺 {getDiabetesTypeLabel(patient.patientInfo.diabetesType)}
                        </span>
                      )}
                      {patient.patientInfo.age && (
                        <span style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          background: 'rgba(100,108,255,0.1)',
                          color: 'var(--text)',
                          border: '1px solid rgba(100,108,255,0.2)'
                        }}>
                          🎂 {patient.patientInfo.age} سنة
                        </span>
                      )}
                    </div>
                  )}

                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    <span>📅</span>
                    <span>انضم: {new Date(patient.assignedAt).toLocaleDateString('ar-SA', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

