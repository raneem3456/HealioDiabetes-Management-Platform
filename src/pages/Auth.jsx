import { useEffect, useMemo, useState } from 'react'
import './Auth.css'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const roles = [
  { value: 'patient', label: 'مريض' },
  { value: 'doctor', label: 'طبيب' },
  { value: 'nutritionist', label: 'أخصائي تغذية' },
  { value: 'coach', label: 'كوتش' },
  { value: 'admin', label: 'مدير' }
]

const diabetesTypes = [
  { value: 'type1', label: 'النوع الأول (Type 1)' },
  { value: 'type2', label: 'النوع الثاني (Type 2)' },
  { value: 'gestational', label: 'سكري الحمل' },
  { value: 'prediabetes', label: 'ما قبل السكري' },
  { value: 'other', label: 'أخرى' }
]

export default function Auth() {
  const navigate = useNavigate()
  const { login, user } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [role, setRole] = useState('patient')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(null)

  // Patient fields
  const [diabetesType, setDiabetesType] = useState('')
  const [diabetesStartDate, setDiabetesStartDate] = useState('')
  const [diagnosisDate, setDiagnosisDate] = useState('')
  const [age, setAge] = useState('')

  // Professional fields
  const [licenseNumber, setLicenseNumber] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [licenseDocument, setLicenseDocument] = useState(null)

  const canRegister = useMemo(() => role !== 'admin', [role])
  const isPatient = role === 'patient'
  const isProfessional = ['doctor', 'nutritionist', 'coach'].includes(role)

  useEffect(() => {
    if (!canRegister && mode === 'register') {
      setMode('login')
    }
  }, [canRegister, mode])

  const uploadFile = async (file) => {
    if (!file) return null
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    })
    if (!res.ok) throw new Error('فشل رفع الملف')
    let data
    try {
      const text = await res.text()
      data = text ? JSON.parse(text) : {}
    } catch {
      throw new Error('فشل قراءة استجابة السيرفر')
    }
    return data.url
  }

  const submit = async (e) => {
    e.preventDefault()
    setMessage(null)
    try {
      if (mode === 'register') {
        const endpoint = '/api/auth/register'
        const payload = { name, email, password, role }

        // Add patient-specific fields
        if (isPatient) {
          payload.diabetesType = diabetesType
          payload.diabetesStartDate = diabetesStartDate
          payload.diagnosisDate = diagnosisDate
          payload.age = age
        }

        // Add professional-specific fields
        if (isProfessional) {
          payload.licenseNumber = licenseNumber
          payload.specialization = specialization
          // Upload file if provided
          if (licenseDocument) {
            setMessage({ type: 'info', text: 'جاري رفع الملف...' })
            const fileUrl = await uploadFile(licenseDocument)
            payload.licenseDocument = fileUrl
          }
        }

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        let data
        try {
          const text = await res.text()
          data = text ? JSON.parse(text) : {}
        } catch {
          data = {}
        }
        if (!res.ok) throw new Error(data?.error || 'حدث خطأ')

        if (data?.requiresProfileCompletion) {
          setMessage({
            type: 'warning',
            text: 'تم إنشاء الحساب بنجاح. يرجى إكمال معلومات الملف الشخصي قبل المتابعة.'
          })
          // Auto-fill email for profile completion
          setEmail(email)
          setMode('complete-profile')
        } else {
          setMessage({ type: 'success', text: 'تم إنشاء الحساب بنجاح' })
          if (data?.user) {
            login(data.user, data.token || null)
            navigate('/dashboard', { replace: true })
          }
        }
      } else {
        // Login mode
        const endpoint = '/api/auth/login'
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, role })
        })
        let data
        try {
          const text = await res.text()
          data = text ? JSON.parse(text) : {}
        } catch {
          data = {}
        }
        if (!res.ok) throw new Error(data?.error || 'حدث خطأ')

        if (data?.requiresProfileCompletion) {
          setMessage({
            type: 'warning',
            text: 'يرجى إكمال معلومات الملف الشخصي قبل المتابعة.'
          })
          if (data?.user) {
            login(data.user, data.token || null)
            // Update role and email from user data to ensure they're available for profile completion
            setRole(data.user.role || role)
            setEmail(data.user.email || email)
          }
          setMode('complete-profile')
        } else {
          setMessage({ type: 'success', text: 'تم تسجيل الدخول' })
          if (data?.user) {
            login(data.user, data.token || null)
            navigate('/dashboard', { replace: true })
          }
        }
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const completeProfile = async (e) => {
    e.preventDefault()
    setMessage(null)
    try {
      const endpoint = '/api/auth/profile'
      // Use user data from context if available, otherwise use state
      const userEmail = user?.email || email
      const userRole = user?.role || role
      
      if (!userEmail || !userRole) {
        throw new Error('يرجى التأكد من وجود البريد الإلكتروني والدور')
      }
      
      const payload = { email: userEmail, role: userRole }

      if (isPatient) {
        payload.diabetesType = diabetesType
        payload.diabetesStartDate = diabetesStartDate
        payload.diagnosisDate = diagnosisDate
        payload.age = age
      }

      if (isProfessional) {
        payload.licenseNumber = licenseNumber
        payload.specialization = specialization
        // Upload file if provided
        if (licenseDocument) {
          setMessage({ type: 'info', text: 'جاري رفع الملف...' })
          const fileUrl = await uploadFile(licenseDocument)
          payload.licenseDocument = fileUrl
        }
      }

      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'حدث خطأ')

      setMessage({ type: 'success', text: 'تم تحديث الملف الشخصي بنجاح' })
      if (data?.user) {
        login(data.user, data.token || null)
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-header">
        <div className="auth-tabs" role="tablist" aria-label="auth-modes">
          <button
            type="button"
            className="auth-tab"
            onClick={() => setMode('login')}
            aria-selected={mode === 'login'}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            className="auth-tab"
            onClick={() => setMode('register')}
            aria-selected={mode === 'register'}
            title={!canRegister ? 'المدير لا يمكنه إنشاء حساب' : ''}
            disabled={!canRegister}
          >
            إنشاء حساب
          </button>
        </div>
      </div>

      <div className="auth-grid">
        <div className="auth-card">
          <h3>البيانات الأساسية</h3>
          <div className="form-row">
            <label>الدخول بصفة</label>
            <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {(mode === 'register' || mode === 'complete-profile') && (
            <>
              {mode === 'register' && (
                <form onSubmit={submit}>
                  <div className="form-row">
                    <label>الاسم الكامل</label>
                    <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>

                  <div className="form-row">
                    <label>البريد الإلكتروني</label>
                    <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>

                  <div className="form-row">
                    <label>كلمة المرور</label>
                    <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>

                  {/* Patient-specific fields */}
                  {isPatient && (
                    <>
                      <div className="form-row">
                        <label>نوع السكري</label>
                        <select className="select" value={diabetesType} onChange={(e) => setDiabetesType(e.target.value)} required>
                          <option value="">-- اختر نوع السكري --</option>
                          {diabetesTypes.map((dt) => (
                            <option key={dt.value} value={dt.value}>{dt.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-row">
                        <label>تاريخ بداية السكري</label>
                        <input
                          className="input"
                          type="date"
                          value={diabetesStartDate}
                          onChange={(e) => setDiabetesStartDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>تاريخ التشخيص</label>
                        <input
                          className="input"
                          type="date"
                          value={diagnosisDate}
                          onChange={(e) => setDiagnosisDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>العمر</label>
                        <input
                          className="input"
                          type="number"
                          min="1"
                          max="120"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  )}

                  {/* Professional-specific fields */}
                  {isProfessional && (
                    <>
                      <div className="form-row">
                        <label>رقم الترخيص</label>
                        <input
                          className="input"
                          value={licenseNumber}
                          onChange={(e) => setLicenseNumber(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>التخصص</label>
                        <input
                          className="input"
                          value={specialization}
                          onChange={(e) => setSpecialization(e.target.value)}
                          placeholder="مثال: أخصائي غدد صماء، أخصائي تغذية لمرضى السكري..."
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>وثيقة الترخيص (PDF أو صورة)</label>
                        <div style={{
                          border: '2px dashed var(--border)',
                          borderRadius: '12px',
                          padding: '16px',
                          background: 'var(--bg)',
                          transition: 'all 0.2s',
                          cursor: 'pointer',
                          position: 'relative'
                        }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary)'
                            e.currentTarget.style.background = 'rgba(100,108,255,0.05)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border)'
                            e.currentTarget.style.background = 'var(--bg)'
                          }}
                        >
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setLicenseDocument(e.target.files[0] || null)}
                            style={{
                              position: 'absolute',
                              width: '100%',
                              height: '100%',
                              top: 0,
                              left: 0,
                              opacity: 0,
                              cursor: 'pointer'
                            }}
                          />
                          {licenseDocument ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: '20px' }}>📄</span>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                  {licenseDocument.name}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                                  {(licenseDocument.size / 1024 / 1024).toFixed(2)} MB
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setLicenseDocument(null)
                                }}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border)',
                                  background: 'var(--surface)',
                                  cursor: 'pointer',
                                  fontSize: '0.75rem'
                                }}
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
                              <div style={{ fontSize: '24px', marginBottom: 8 }}>📎</div>
                              <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>
                                اضغط لرفع الملف
                              </div>
                              <div style={{ fontSize: '0.75rem' }}>
                                PDF, JPG, PNG (حد أقصى 10MB)
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <button className="submit-btn" type="submit">
                    إنشاء حساب
                  </button>
                </form>
              )}

              {mode === 'complete-profile' && (
                <form onSubmit={completeProfile}>
                  <h4 style={{ marginBlockEnd: '1rem' }}>إكمال الملف الشخصي</h4>

                  {/* Patient-specific fields */}
                  {isPatient && (
                    <>
                      <div className="form-row">
                        <label>نوع السكري</label>
                        <select className="select" value={diabetesType} onChange={(e) => setDiabetesType(e.target.value)} required>
                          <option value="">-- اختر نوع السكري --</option>
                          {diabetesTypes.map((dt) => (
                            <option key={dt.value} value={dt.value}>{dt.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-row">
                        <label>تاريخ بداية السكري</label>
                        <input
                          className="input"
                          type="date"
                          value={diabetesStartDate}
                          onChange={(e) => setDiabetesStartDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>تاريخ التشخيص</label>
                        <input
                          className="input"
                          type="date"
                          value={diagnosisDate}
                          onChange={(e) => setDiagnosisDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>العمر</label>
                        <input
                          className="input"
                          type="number"
                          min="1"
                          max="120"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  )}

                  {/* Professional-specific fields */}
                  {isProfessional && (
                    <>
                      <div className="form-row">
                        <label>رقم الترخيص</label>
                        <input
                          className="input"
                          value={licenseNumber}
                          onChange={(e) => setLicenseNumber(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>التخصص</label>
                        <input
                          className="input"
                          value={specialization}
                          onChange={(e) => setSpecialization(e.target.value)}
                          placeholder="مثال: أخصائي غدد صماء، أخصائي تغذية لمرضى السكري..."
                          required
                        />
                      </div>

                      <div className="form-row">
                        <label>وثيقة الترخيص (PDF أو صورة)</label>
                        <div style={{
                          border: '2px dashed var(--border)',
                          borderRadius: '12px',
                          padding: '16px',
                          background: 'var(--bg)',
                          transition: 'all 0.2s',
                          cursor: 'pointer',
                          position: 'relative'
                        }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary)'
                            e.currentTarget.style.background = 'rgba(100,108,255,0.05)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border)'
                            e.currentTarget.style.background = 'var(--bg)'
                          }}
                        >
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setLicenseDocument(e.target.files[0] || null)}
                            style={{
                              position: 'absolute',
                              width: '100%',
                              height: '100%',
                              top: 0,
                              left: 0,
                              opacity: 0,
                              cursor: 'pointer'
                            }}
                          />
                          {licenseDocument ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: '20px' }}>📄</span>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                  {licenseDocument.name}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                                  {(licenseDocument.size / 1024 / 1024).toFixed(2)} MB
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setLicenseDocument(null)
                                }}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border)',
                                  background: 'var(--surface)',
                                  cursor: 'pointer',
                                  fontSize: '0.75rem'
                                }}
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
                              <div style={{ fontSize: '24px', marginBottom: 8 }}>📎</div>
                              <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>
                                اضغط لرفع الملف
                              </div>
                              <div style={{ fontSize: '0.75rem' }}>
                                PDF, JPG, PNG (حد أقصى 10MB)
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <button className="submit-btn" type="submit">
                    إكمال الملف الشخصي
                  </button>
                </form>
              )}
            </>
          )}

          {mode === 'login' && (
            <form onSubmit={submit}>
              <div className="form-row">
                <label>البريد الإلكتروني</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div className="form-row">
                <label>كلمة المرور</label>
                <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <button className="submit-btn" type="submit">
                تسجيل الدخول
              </button>
            </form>
          )}

          {message && (
            <div className={`alert ${message.type}`} role="status">{message.text}</div>
          )}
          {!canRegister && (
            <p className="helper">المدير يمتلك حساباً واحداً فقط ولا يمكن إنشاء حساب جديد.</p>
          )}
        </div>

        <div className="auth-card side-card">
          <h3>مرحباً بك 👋</h3>
          <ul className="side-list">
            <li>تجربة استخدام سلسة وموجّهة لكل دور.</li>
            <li>حماية كلمات المرور وتخزين رمز الجلسة محلياً.</li>
            <li>تنبيهات فورية للنجاح والأخطاء.</li>
            <li>تصميم متجاوب يعمل على كل الشاشات.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}


