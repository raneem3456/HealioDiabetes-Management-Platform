import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import GlucoseChart from '../../components/GlucoseChart'

export default function DoctorPatientsPage() {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientData, setPatientData] = useState(null)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/doctor/patients?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => {
        // Ensure data is an array
        if (Array.isArray(data)) {
          setPatients(data)
        } else if (data && Array.isArray(data.patients)) {
          setPatients(data.patients)
        } else {
          setPatients([])
        }
      })
      .catch(() => setPatients([]))
  }, [user?.email])

  useEffect(() => {
    if (selectedPatient && user?.email) {
      fetch(`/api/patient/overview?patientEmail=${encodeURIComponent(selectedPatient)}`)
        .then((r) => r.json())
        .then(setPatientData)
        .catch(() => setPatientData(null))
    }
  }, [selectedPatient, user?.email])

  const filteredPatients = Array.isArray(patients) ? patients.filter(p =>
    p.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.name?.toLowerCase().includes(search.toLowerCase())
  ) : []

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>إدارة المرضى</h1>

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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>قائمة المرضى</h2>
          <input
            className="input"
            placeholder="بحث عن مريض..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', marginBottom: 16, boxSizing: 'border-box' }}
          />
          <div style={{ maxHeight: '600px', overflow: 'auto' }}>
            {filteredPatients.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
                لا يوجد مرضى
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {filteredPatients.map((patient) => (
                  <button
                    key={patient.email}
                    onClick={() => setSelectedPatient(patient.email)}
                    style={{
                      padding: '12px',
                      background: selectedPatient === patient.email ? 'rgba(100,108,255,0.1)' : 'transparent',
                      border: selectedPatient === patient.email ? '2px solid var(--primary)' : '1px solid var(--border)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'right',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{patient.name || patient.email}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{patient.email}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          {selectedPatient && patientData ? (
            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>
                ملف المريض: {selectedPatient}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                <div style={{ padding: '16px', background: 'rgba(100,108,255,0.05)', borderRadius: '8px' }}>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>متوسط السكر</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>
                    {patientData.glucose?.avg || '--'} mg/dL
                  </div>
                </div>
                <div style={{ padding: '16px', background: 'rgba(100,108,255,0.05)', borderRadius: '8px' }}>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>HbA1c</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>
                    {patientData.glucose?.avg ? ((patientData.glucose.avg + 46.7) / 28.7).toFixed(1) : '--'}%
                  </div>
                </div>
                <div style={{ padding: '16px', background: 'rgba(100,108,255,0.05)', borderRadius: '8px' }}>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>آخر قراءة</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>
                    {patientData.glucose?.latest || '--'} mg/dL
                  </div>
                </div>
              </div>
              {patientData.glucose?.points && patientData.glucose.points.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>رسم بياني للسكر</h3>
                  <GlucoseChart width={700} height={200} data={patientData.glucose.points} unit={patientData.glucose.unit || 'mg/dL'} />
                </div>
              )}
            </div>
          ) : (
            <div className="surface-card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>👥</div>
              <div>اختر مريضاً لعرض تفاصيله</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

