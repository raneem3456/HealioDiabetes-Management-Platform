import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../../auth/AuthContext'
import ListCard from '../../components/ListCard'
import StatCard from '../../components/StatCard'
import Notifications from '../../components/Notifications'
import PatientsList from '../../components/PatientsList'

export default function CoachDashboard() {
  const { user } = useAuth()
  const [programs, setPrograms] = useState([])
  const [summary, setSummary] = useState(null)
  const [progress, setProgress] = useState([])
  const [exercises, setExercises] = useState([])
  const [selectedProgram, setSelectedProgram] = useState(null)
  const [showExerciseModal, setShowExerciseModal] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [sessions, setSessions] = useState([])
  const [evaluations, setEvaluations] = useState([])
  const [patientNotes, setPatientNotes] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [showSessionModal, setShowSessionModal] = useState(false)
  const [showEvaluationModal, setShowEvaluationModal] = useState(false)
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [selectedExercisesForNewProgram, setSelectedExercisesForNewProgram] = useState([])
  const exerciseFormRef = useRef(null)
  const [loadingStates, setLoadingStates] = useState({
    program: false,
    session: false,
    evaluation: false,
    note: false,
    exercise: false
  })

  const refresh = () => {
    if (!user?.email) return
    fetch(`/api/coach/programs?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setPrograms).catch(() => setPrograms([]))
    fetch(`/api/coach/overview?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setSummary).catch(() => setSummary({}))
    fetch(`/api/coach/progress?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setProgress).catch(() => setProgress([]))
    fetch(`/api/coach/exercises?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setExercises).catch(() => setExercises([]))
    fetch(`/api/coach/sessions?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setSessions).catch(() => setSessions([]))
    fetch(`/api/coach/evaluations?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setEvaluations).catch(() => setEvaluations([]))
    fetch(`/api/coach/patient-notes?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setPatientNotes).catch(() => setPatientNotes([]))
    fetch(`/api/coach/statistics?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setStatistics).catch(() => setStatistics(null))
  }
  useEffect(() => { refresh() }, [user?.email]) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePatientAccepted = () => {
    refresh()
  }

  const submitProgram = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.program) return
    setLoadingStates(prev => ({ ...prev, program: true }))

    const form = e.currentTarget
    if (!form) {
      setLoadingStates(prev => ({ ...prev, program: false }))
      alert('حدث خطأ في النموذج')
      return
    }

    const f = new FormData(form)
    const payload = {
      patientEmail: f.get('patientEmail')?.trim(),
      title: f.get('title')?.trim(),
      weeklyTargetMinutes: Number(f.get('weeklyTargetMinutes')) || 150,
      professionalEmail: user.email,
      exercises: selectedExercisesForNewProgram
    }

    // Validate required fields
    if (!payload.patientEmail || !payload.title) {
      alert('يرجى إدخال البريد الإلكتروني للمريض والعنوان')
      return
    }

    try {
      const response = await fetch('/api/coach/programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        let errorMessage = 'فشل في إنشاء البرنامج'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch {
          const text = await response.text()
          errorMessage = `خطأ ${response.status}: ${text || errorMessage}`
        }
        alert(`❌ ${errorMessage}`)
        return
      }

      await response.json()

      // Reset form
      try {
        if (form && typeof form.reset === 'function') {
          form.reset()
        }
      } catch (resetError) {
        console.warn('Failed to reset form:', resetError)
      }

      setSelectedExercisesForNewProgram([])
      // Wait a moment to ensure backend has saved
      await new Promise(resolve => setTimeout(resolve, 200))
      refresh()
      alert('✅ تم إنشاء البرنامج بنجاح!')
    } catch (error) {
      console.error('Error creating program:', error)
      alert(`❌ حدث خطأ أثناء إنشاء البرنامج: ${error.message || 'خطأ غير معروف'}`)
    } finally {
      setLoadingStates(prev => ({ ...prev, program: false }))
    }
  }

  const submitExercise = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.exercise) {
      if (loadingStates.exercise) return
      alert('يجب تسجيل الدخول أولاً')
      return
    }
    setLoadingStates(prev => ({ ...prev, exercise: true }))

    const form = e.currentTarget
    if (!form) {
      setLoadingStates(prev => ({ ...prev, exercise: false }))
      alert('حدث خطأ في النموذج')
      return
    }

    try {
      const f = new FormData(form)
      const name = f.get('name')?.trim()
      const description = f.get('description')?.trim()
      const category = f.get('category')
      const youtubeUrl = f.get('youtubeUrl')?.trim()

      const payload = {
        name: name || '',
        description: description || '',
        category: category || 'عام',
        youtubeUrl: youtubeUrl && youtubeUrl.length > 0 ? youtubeUrl : null,
        professionalEmail: user.email
      }

      // Validate required fields
      if (!payload.name || payload.name.length === 0) {
        alert('اسم التمرين مطلوب')
        return
      }

      const response = await fetch('/api/coach/exercises', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        let errorMessage = 'فشل في إضافة التمرين'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch {
          const text = await response.text()
          errorMessage = `خطأ ${response.status}: ${text || errorMessage}`
        }
        alert(errorMessage)
        return
      }

      await response.json()

      // Reset form and close modal
      try {
        if (form && typeof form.reset === 'function') {
          form.reset()
        }
        // Also try to reset via ref if available
        if (exerciseFormRef.current && typeof exerciseFormRef.current.reset === 'function') {
          exerciseFormRef.current.reset()
        }
      } catch (resetError) {
        console.warn('Failed to reset form:', resetError)
      }
      setShowExerciseModal(false)

      // Wait a moment to ensure backend has saved
      await new Promise(resolve => setTimeout(resolve, 200))
      // Refresh exercises list
      refresh()

      // Show success message
      setTimeout(() => {
        alert('✅ تم إضافة التمرين بنجاح!')
      }, 100)
    } catch (error) {
      console.error('Error adding exercise:', error)
      alert(`❌ حدث خطأ أثناء إضافة التمرين: ${error.message || 'خطأ غير معروف'}`)
    } finally {
      setLoadingStates(prev => ({ ...prev, exercise: false }))
    }
  }

  const handleAssignExercises = async (programId, selectedExerciseIds) => {
    try {
      await fetch(`/api/coach/programs/${programId}/exercises`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exercises: selectedExerciseIds })
      })
      refresh()
      setSelectedProgram(null)
    } catch {
      alert('فشل في ربط التمارين بالبرنامج')
    }
  }

  const deleteExercise = async (exerciseId) => {
    if (!user?.email || !confirm('هل أنت متأكد من حذف هذا التمرين؟')) return
    try {
      await fetch(`/api/coach/exercises/${exerciseId}?professionalEmail=${encodeURIComponent(user.email)}`, {
        method: 'DELETE'
      })
      refresh()
    } catch {
      alert('فشل في حذف التمرين')
    }
  }

  const submitProgress = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      date: f.get('date'),
      minutes: Number(f.get('minutes')),
      professionalEmail: user.email
    }
    await fetch('/api/coach/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    e.currentTarget.reset()
    refresh()
  }

  const submitSession = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      date: f.get('date'),
      time: f.get('time'),
      duration: Number(f.get('duration')) || 60,
      notes: f.get('notes'),
      type: f.get('type') || 'session',
      professionalEmail: user.email
    }
    await fetch('/api/coach/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    e.currentTarget.reset()
    setShowSessionModal(false)
    refresh()
  }

  const submitEvaluation = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.evaluation) return
    setLoadingStates(prev => ({ ...prev, evaluation: true }))
    try {
      const f = new FormData(e.currentTarget)
      const strengths = f.get('strengths')?.split('\n').filter(s => s.trim()) || []
      const weaknesses = f.get('weaknesses')?.split('\n').filter(s => s.trim()) || []
      const recommendations = f.get('recommendations')?.split('\n').filter(s => s.trim()) || []
      const payload = {
        patientEmail: f.get('patientEmail'),
        date: f.get('date'),
        score: f.get('score') ? Number(f.get('score')) : null,
        strengths,
        weaknesses,
        recommendations,
        notes: f.get('notes'),
        professionalEmail: user.email
      }
      await fetch('/api/coach/evaluations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      e.currentTarget.reset()
      setShowEvaluationModal(false)
      refresh()
    } finally {
      setLoadingStates(prev => ({ ...prev, evaluation: false }))
    }
  }

  const submitNote = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.note) return
    setLoadingStates(prev => ({ ...prev, note: true }))
    try {
      const f = new FormData(e.currentTarget)
      const tags = f.get('tags')?.split(',').map(t => t.trim()).filter(t => t) || []
      const payload = {
        patientEmail: f.get('patientEmail'),
        note: f.get('note'),
        category: f.get('category') || 'general',
        tags,
        professionalEmail: user.email
      }
      await fetch('/api/coach/patient-notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      e.currentTarget.reset()
      setShowNoteModal(false)
      refresh()
    } finally {
      setLoadingStates(prev => ({ ...prev, note: false }))
    }
  }

  // Note: assignedPatients variable removed as it's not used in current implementation

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2>لوحة الكوتش</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={activeTab === 'overview' ? 'submit-btn' : 'btn-secondary'}
            onClick={() => setActiveTab('overview')}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            نظرة عامة
          </button>
          <button
            className={activeTab === 'sessions' ? 'submit-btn' : 'btn-secondary'}
            onClick={() => setActiveTab('sessions')}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            الجلسات
          </button>
          <button
            className={activeTab === 'evaluations' ? 'submit-btn' : 'btn-secondary'}
            onClick={() => setActiveTab('evaluations')}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            التقييمات
          </button>
          <button
            className={activeTab === 'notes' ? 'submit-btn' : 'btn-secondary'}
            onClick={() => setActiveTab('notes')}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            الملاحظات
          </button>
          <button
            className={activeTab === 'statistics' ? 'submit-btn' : 'btn-secondary'}
            onClick={() => setActiveTab('statistics')}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            الإحصائيات
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Notifications onAccept={handlePatientAccepted} />
            <PatientsList />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
            <ListCard title="البرامج النشطة" items={programs.slice().reverse()} renderItem={(p) => {
              // Calculate progress for this program
              const programProgress = progress.filter(prog =>
                prog.patientEmail.toLowerCase() === p.patientEmail.toLowerCase()
              );
              const thisWeekStart = new Date();
              thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
              const thisWeekProgress = programProgress.filter(prog =>
                prog.date >= thisWeekStart.toISOString().slice(0, 10)
              );
              const weeklyMinutes = thisWeekProgress.reduce((sum, prog) => sum + (prog.minutes || 0), 0);
              const progressPercent = p.weeklyTargetMinutes > 0
                ? Math.min(100, Math.round((weeklyMinutes / p.weeklyTargetMinutes) * 100))
                : 0;

              return (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <button
                      onClick={() => setSelectedProgram(p)}
                      className="btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                    >
                      ✏️ تحديد التمارين
                    </button>
                  </div>
                  <div className="helper">{p.patientEmail} — {new Date(p.ts).toLocaleDateString('ar-SA')}</div>
                  <div className="helper" style={{ marginTop: 4 }}>
                    هدف أسبوعي: {p.weeklyTargetMinutes} دقيقة
                  </div>
                  {p.exercises && p.exercises.length > 0 && (
                    <div className="helper" style={{ marginTop: 4 }}>
                      التمارين المحددة: {p.exercises.length} تمرين
                    </div>
                  )}
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>
                      التقدم هذا الأسبوع: {weeklyMinutes} / {p.weeklyTargetMinutes} دقيقة ({progressPercent}%)
                    </div>
                    <div style={{ height: 6, background: 'rgba(0,0,0,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${progressPercent}%`,
                        background: progressPercent >= 100 ? '#10b981' : progressPercent >= 70 ? '#f59e0b' : '#ef4444',
                        transition: 'width 0.3s'
                      }} />
                    </div>
                  </div>
                </div>
              );
            }} />
            <div className="surface-card" style={{ padding: 16 }}>
              <h3>نظرة عامة</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
                <StatCard title="برامج نشطة" value={summary?.programsActive ?? programs.length} />
                <StatCard title="معدل الالتزام" value={`${Math.round((summary?.adherenceRate || 0) * 100)}%`} />
                <StatCard title="جلسات هذا الأسبوع" value={summary?.sessionsThisWeek ?? 0} />
                <StatCard title="دقائق هذا الأسبوع" value={summary?.totalMinutesThisWeek ?? 0} hint="دقيقة" />
              </div>
              {summary?.patientsCount !== undefined && (
                <div style={{ marginTop: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>
                  عدد المرضى: {summary.patientsCount}
                </div>
              )}
            </div>
          </div>

          {progress.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <ListCard title="سجل التقدم" items={progress.slice().reverse().slice(0, 10)} renderItem={(prog) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{prog.minutes} دقيقة من التمارين</div>
                  <div className="helper">
                    {prog.patientEmail} — {new Date(prog.date || prog.ts).toLocaleDateString('ar-SA')}
                  </div>
                </div>
              )} />
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
            <form className="surface-card" style={{ padding: 16 }} onSubmit={submitProgram}>
              <h3>إنشاء برنامج</h3>
              <div className="form-row"><label>البريد</label><input className="input" name="patientEmail" type="email" required /></div>
              <div className="form-row"><label>العنوان</label><input className="input" name="title" required /></div>
              <div className="form-row"><label>الهدف الأسبوعي (دقيقة)</label><input className="input" name="weeklyTargetMinutes" type="number" defaultValue="150" /></div>

              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اختر التمارين</label>
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: 8
                }}>
                  {exercises.length === 0 ? (
                    <div className="helper" style={{ padding: 12, textAlign: 'center' }}>
                      لا توجد تمارين متاحة. قم بإضافة تمارين أولاً.
                    </div>
                  ) : (
                    exercises.map((ex) => (
                      <label
                        key={ex.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 12px',
                          cursor: 'pointer',
                          borderRadius: 6,
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <input
                          type="checkbox"
                          checked={selectedExercisesForNewProgram.includes(ex.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedExercisesForNewProgram([...selectedExercisesForNewProgram, ex.id])
                            } else {
                              setSelectedExercisesForNewProgram(selectedExercisesForNewProgram.filter(id => id !== ex.id))
                            }
                          }}
                          style={{ cursor: 'pointer' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 500 }}>{ex.name}</div>
                          {ex.category && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{ex.category}</div>
                          )}
                        </div>
                      </label>
                    ))
                  )}
                </div>
                {selectedExercisesForNewProgram.length > 0 && (
                  <div className="helper" style={{ marginTop: 8 }}>
                    تم اختيار {selectedExercisesForNewProgram.length} تمرين
                  </div>
                )}
              </div>

              <button className="submit-btn" type="submit">حفظ البرنامج</button>
            </form>

            <form className="surface-card" style={{ padding: 16 }} onSubmit={submitProgress}>
              <h3>تسجيل تقدم</h3>
              <div className="form-row"><label>البريد</label><input className="input" name="patientEmail" type="email" required /></div>
              <div className="form-row"><label>التاريخ</label><input className="input" name="date" type="date" /></div>
              <div className="form-row"><label>الدقائق</label><input className="input" name="minutes" type="number" min="0" step="5" required /></div>
              <button className="submit-btn" type="submit">حفظ التقدم</button>
            </form>
          </div>

          {/* Exercises Management */}
          <div style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>إدارة التمارين</h2>
              <button
                onClick={() => setShowExerciseModal(true)}
                className="submit-btn"
                style={{ padding: '8px 16px' }}
              >
                ➕ إضافة تمرين جديد
              </button>
            </div>

            <div className="surface-card" style={{ padding: 16 }}>
              <h3 style={{ marginBottom: 16 }}>التمارين المتاحة</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {exercises.map((ex) => (
                  <div
                    key={ex.id}
                    style={{
                      padding: 12,
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      background: ex.isDefault ? 'rgba(100,108,255,0.05)' : 'var(--surface)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>{ex.name}</div>
                        {ex.category && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 4 }}>
                            {ex.category}
                          </div>
                        )}
                        {ex.description && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: 4 }}>
                            {ex.description}
                          </div>
                        )}
                        {ex.youtubeUrl && (
                          <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: 4 }}>
                            🎥 رابط يوتيوب متوفر
                          </div>
                        )}
                        {ex.isDefault && (
                          <div style={{ fontSize: '0.75rem', color: '#646cff', marginTop: 4 }}>
                            ⭐ تمرين ثابت
                          </div>
                        )}
                      </div>
                      {!ex.isDefault && (
                        <button
                          onClick={() => deleteExercise(ex.id)}
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.75rem',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: 4,
                            cursor: 'pointer'
                          }}
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Exercise Modal */}
          {showExerciseModal && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000
            }}>
              <div className="surface-card" style={{ padding: 24, maxWidth: 500, width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3>إضافة تمرين جديد</h3>
                  <button
                    onClick={() => setShowExerciseModal(false)}
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>
                <form ref={exerciseFormRef} onSubmit={submitExercise}>
                  <div className="form-row">
                    <label>اسم التمرين</label>
                    <input className="input" name="name" required />
                  </div>
                  <div className="form-row">
                    <label>الوصف</label>
                    <textarea className="input" name="description" rows="3" />
                  </div>
                  <div className="form-row">
                    <label>الفئة</label>
                    <select className="input" name="category">
                      <option value="عام">عام</option>
                      <option value="إحماء">إحماء</option>
                      <option value="كارديو">كارديو</option>
                      <option value="قوة">قوة</option>
                      <option value="مرونة">مرونة</option>
                      <option value="يوغا">يوغا</option>
                    </select>
                  </div>
                  <div className="form-row">
                    <label>رابط يوتيوب (اختياري)</label>
                    <input className="input" name="youtubeUrl" type="url" placeholder="https://www.youtube.com/watch?v=..." />
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                      يمكنك إضافة رابط فيديو يوتيوب لشرح التمرين
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button className="submit-btn" type="submit">حفظ</button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setShowExerciseModal(false)}
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Assign Exercises Modal */}
          {selectedProgram && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000
            }}>
              <div className="surface-card" style={{ padding: 24, maxWidth: 600, width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3>تحديد التمارين للبرنامج: {selectedProgram.title}</h3>
                  <button
                    onClick={() => setSelectedProgram(null)}
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>
                <ExerciseSelector
                  exercises={exercises}
                  selectedExercises={selectedProgram.exercises || []}
                  onSave={(selectedIds) => handleAssignExercises(selectedProgram.id, selectedIds)}
                  onCancel={() => setSelectedProgram(null)}
                />
              </div>
            </div>
          )}
        </>)}

      {activeTab === 'sessions' && (
        <SessionsTab
          sessions={sessions}
          onAddSession={() => setShowSessionModal(true)}
          onDeleteSession={async (id) => {
            if (confirm('هل أنت متأكد من حذف هذه الجلسة؟')) {
              await fetch(`/api/coach/sessions/${id}?professionalEmail=${encodeURIComponent(user.email)}`, { method: 'DELETE' })
              refresh()
            }
          }}
          onUpdateSessionStatus={async (id, status) => {
            await fetch(`/api/coach/sessions/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status, professionalEmail: user.email })
            })
            refresh()
          }}
        />
      )}

      {activeTab === 'evaluations' && (
        <EvaluationsTab
          evaluations={evaluations}
          onAddEvaluation={() => setShowEvaluationModal(true)}
          onDeleteEvaluation={async (id) => {
            if (confirm('هل أنت متأكد من حذف هذا التقييم؟')) {
              await fetch(`/api/coach/evaluations/${id}?professionalEmail=${encodeURIComponent(user.email)}`, { method: 'DELETE' })
              refresh()
            }
          }}
        />
      )}

      {activeTab === 'notes' && (
        <NotesTab
          notes={patientNotes}
          onAddNote={() => setShowNoteModal(true)}
          onDeleteNote={async (id) => {
            if (confirm('هل أنت متأكد من حذف هذه الملاحظة؟')) {
              await fetch(`/api/coach/patient-notes/${id}?professionalEmail=${encodeURIComponent(user.email)}`, { method: 'DELETE' })
              refresh()
            }
          }}
        />
      )}

      {activeTab === 'statistics' && (
        <StatisticsTab statistics={statistics} />
      )}

      {/* Session Modal */}
      {showSessionModal && (
        <Modal title="إضافة جلسة جديدة" onClose={() => setShowSessionModal(false)}>
          <form onSubmit={submitSession}>
            <div className="form-row"><label>البريد الإلكتروني للمريض</label><input className="input" name="patientEmail" type="email" required /></div>
            <div className="form-row"><label>التاريخ</label><input className="input" name="date" type="date" required /></div>
            <div className="form-row"><label>الوقت</label><input className="input" name="time" type="time" required /></div>
            <div className="form-row"><label>المدة (دقيقة)</label><input className="input" name="duration" type="number" defaultValue="60" /></div>
            <div className="form-row"><label>النوع</label><select className="input" name="type"><option value="session">جلسة</option><option value="followup">متابعة</option></select></div>
            <div className="form-row"><label>ملاحظات</label><textarea className="input" name="notes" rows="3" /></div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="submit-btn" type="submit">حفظ</button>
              <button type="button" className="btn-secondary" onClick={() => setShowSessionModal(false)}>إلغاء</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Evaluation Modal */}
      {showEvaluationModal && (
        <Modal title="إضافة تقييم جديد" onClose={() => setShowEvaluationModal(false)}>
          <form onSubmit={submitEvaluation}>
            <div className="form-row"><label>البريد الإلكتروني للمريض</label><input className="input" name="patientEmail" type="email" required /></div>
            <div className="form-row"><label>التاريخ</label><input className="input" name="date" type="date" /></div>
            <div className="form-row"><label>التقييم (1-10)</label><input className="input" name="score" type="number" min="1" max="10" /></div>
            <div className="form-row"><label>نقاط القوة (سطر لكل نقطة)</label><textarea className="input" name="strengths" rows="3" /></div>
            <div className="form-row"><label>نقاط الضعف (سطر لكل نقطة)</label><textarea className="input" name="weaknesses" rows="3" /></div>
            <div className="form-row"><label>التوصيات (سطر لكل توصية)</label><textarea className="input" name="recommendations" rows="3" /></div>
            <div className="form-row"><label>ملاحظات إضافية</label><textarea className="input" name="notes" rows="3" /></div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="submit-btn" type="submit">حفظ</button>
              <button type="button" className="btn-secondary" onClick={() => setShowEvaluationModal(false)}>إلغاء</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Note Modal */}
      {showNoteModal && (
        <Modal title="إضافة ملاحظة جديدة" onClose={() => setShowNoteModal(false)}>
          <form onSubmit={submitNote}>
            <div className="form-row"><label>البريد الإلكتروني للمريض</label><input className="input" name="patientEmail" type="email" required /></div>
            <div className="form-row"><label>الملاحظة</label><textarea className="input" name="note" rows="5" required /></div>
            <div className="form-row"><label>الفئة</label><select className="input" name="category"><option value="general">عام</option><option value="progress">تقدم</option><option value="concern">مخاوف</option><option value="achievement">إنجاز</option></select></div>
            <div className="form-row"><label>الوسوم (مفصولة بفواصل)</label><input className="input" name="tags" placeholder="مثال: مهم, متابعة" /></div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="submit-btn" type="submit">حفظ</button>
              <button type="button" className="btn-secondary" onClick={() => setShowNoteModal(false)}>إلغاء</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

// Modal Component
function Modal({ title, children, onClose }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="surface-card" style={{ padding: 24, maxWidth: 600, width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// Sessions Tab
function SessionsTab({ sessions, onAddSession, onDeleteSession, onUpdateSessionStatus }) {
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = sessions.filter(s => s.date >= today && s.status === 'scheduled')
  const past = sessions.filter(s => s.date < today || s.status === 'completed').slice(0, 20)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3>تقويم الجلسات</h3>
        <button className="submit-btn" onClick={onAddSession}>➕ إضافة جلسة جديدة</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="surface-card" style={{ padding: 16 }}>
          <h4 style={{ marginBottom: 12 }}>الجلسات القادمة ({upcoming.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {upcoming.length === 0 ? (
              <div className="helper">لا توجد جلسات قادمة</div>
            ) : (
              upcoming.map(s => (
                <div key={s.id} style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div style={{ fontWeight: 600 }}>{s.patientEmail}</div>
                  <div className="helper">{s.date} في {s.time}</div>
                  <div className="helper">المدة: {s.duration} دقيقة</div>
                  {s.notes && <div className="helper" style={{ marginTop: 4 }}>{s.notes}</div>}
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={() => onUpdateSessionStatus(s.id, 'completed')}>تمت</button>
                    <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={() => onUpdateSessionStatus(s.id, 'cancelled')}>إلغاء</button>
                    <button style={{ padding: '4px 8px', fontSize: '0.8rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }} onClick={() => onDeleteSession(s.id)}>حذف</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="surface-card" style={{ padding: 16 }}>
          <h4 style={{ marginBottom: 12 }}>الجلسات السابقة</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '500px', overflow: 'auto' }}>
            {past.length === 0 ? (
              <div className="helper">لا توجد جلسات سابقة</div>
            ) : (
              past.map(s => (
                <div key={s.id} style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div style={{ fontWeight: 600 }}>{s.patientEmail}</div>
                  <div className="helper">{s.date} في {s.time}</div>
                  <div className="helper">الحالة: {s.status === 'completed' ? '✅ تمت' : s.status === 'cancelled' ? '❌ ألغيت' : '⏳ مجدولة'}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Evaluations Tab
function EvaluationsTab({ evaluations, onAddEvaluation, onDeleteEvaluation }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3>تقييمات المرضى</h3>
        <button className="submit-btn" onClick={onAddEvaluation}>➕ إضافة تقييم جديد</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
        {evaluations.length === 0 ? (
          <div className="surface-card" style={{ padding: 24, textAlign: 'center' }}>
            <div className="helper">لا توجد تقييمات حالياً</div>
          </div>
        ) : (
          evaluations.slice(0, 20).map(e => (
            <div key={e.id} className="surface-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{e.patientEmail}</div>
                  <div className="helper">{e.date}</div>
                </div>
                {e.score !== null && (
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#646cff' }}>{e.score}/10</div>
                )}
              </div>
              {e.strengths && e.strengths.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>نقاط القوة:</div>
                  <ul style={{ margin: 0, paddingRight: 20, fontSize: '0.85rem' }}>
                    {e.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
              {e.weaknesses && e.weaknesses.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>نقاط الضعف:</div>
                  <ul style={{ margin: 0, paddingRight: 20, fontSize: '0.85rem' }}>
                    {e.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}
              {e.notes && <div style={{ fontSize: '0.85rem', marginTop: 8, color: 'var(--muted)' }}>{e.notes}</div>}
              <button style={{ marginTop: 12, padding: '4px 8px', fontSize: '0.75rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }} onClick={() => onDeleteEvaluation(e.id)}>حذف</button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// Notes Tab
function NotesTab({ notes, onAddNote, onDeleteNote }) {
  const categoryLabels = { general: 'عام', progress: 'تقدم', concern: 'مخاوف', achievement: 'إنجاز' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3>الملاحظات الخاصة</h3>
        <button className="submit-btn" onClick={onAddNote}>➕ إضافة ملاحظة جديدة</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {notes.length === 0 ? (
          <div className="surface-card" style={{ padding: 24, textAlign: 'center' }}>
            <div className="helper">لا توجد ملاحظات حالياً</div>
          </div>
        ) : (
          notes.slice(0, 30).map(n => (
            <div key={n.id} className="surface-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{n.patientEmail}</div>
                  <div className="helper">{new Date(n.ts).toLocaleDateString('ar-SA')}</div>
                </div>
                <div style={{ padding: '4px 8px', background: 'rgba(100,108,255,0.1)', borderRadius: 4, fontSize: '0.75rem' }}>
                  {categoryLabels[n.category] || n.category}
                </div>
              </div>
              <div style={{ fontSize: '0.9rem', marginBottom: 8 }}>{n.note}</div>
              {n.tags && n.tags.length > 0 && (
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
                  {n.tags.map((tag, i) => (
                    <span key={i} style={{ padding: '2px 6px', background: 'rgba(100,108,255,0.1)', borderRadius: 4, fontSize: '0.7rem' }}>{tag}</span>
                  ))}
                </div>
              )}
              <button style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }} onClick={() => onDeleteNote(n.id)}>حذف</button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// Statistics Tab
function StatisticsTab({ statistics }) {
  if (!statistics) {
    return <div className="surface-card" style={{ padding: 24, textAlign: 'center' }}>جاري تحميل الإحصائيات...</div>
  }

  return (
    <div>
      <h3 style={{ marginBottom: 24 }}>الإحصائيات المتقدمة</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard title="إجمالي الجلسات" value={statistics.totalSessions} />
        <StatCard title="الجلسات المكتملة" value={statistics.completedSessions} />
        <StatCard title="متوسط التقييم" value={`${statistics.averageScore}/10`} />
        <StatCard title="معدل الإكمال" value={`${statistics.totalSessions > 0 ? Math.round((statistics.completedSessions / statistics.totalSessions) * 100) : 0}%`} />
      </div>

      {statistics.progressTrend && statistics.progressTrend.length > 0 && (
        <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
          <h4 style={{ marginBottom: 12 }}>اتجاه التقدم (آخر 7 أيام)</h4>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 200 }}>
            {statistics.progressTrend.map((pt, i) => {
              const max = Math.max(...statistics.progressTrend.map(p => p.minutes), 100)
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', width: '100%' }}>
                    <div style={{ width: '100%', height: `${(pt.minutes / max) * 100}%`, background: '#646cff', borderRadius: '4px 4px 0 0', minHeight: '4px' }} />
                  </div>
                  <div style={{ fontSize: '0.7rem', marginTop: 4, textAlign: 'center' }}>{new Date(pt.date).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{pt.minutes}د</div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {statistics.adherenceByMonth && statistics.adherenceByMonth.length > 0 && (
        <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
          <h4 style={{ marginBottom: 12 }}>الالتزام حسب الشهر</h4>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 150 }}>
            {statistics.adherenceByMonth.map((am, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', width: '100%' }}>
                  <div style={{ width: '100%', height: `${am.adherence}%`, background: am.adherence >= 70 ? '#10b981' : am.adherence >= 50 ? '#f59e0b' : '#ef4444', borderRadius: '4px 4px 0 0', minHeight: '4px' }} />
                </div>
                <div style={{ fontSize: '0.7rem', marginTop: 4, textAlign: 'center' }}>{am.month}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{am.adherence}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {statistics.topPerformingPatients && statistics.topPerformingPatients.length > 0 && (
        <div className="surface-card" style={{ padding: 16 }}>
          <h4 style={{ marginBottom: 12 }}>أفضل المرضى أداءً</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {statistics.topPerformingPatients.map((p, i) => (
              <div key={i} style={{ padding: 12, background: 'rgba(100,108,255,0.05)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{p.patientEmail}</div>
                  <div className="helper">دقائق: {p.totalMinutes} | تقييم: {p.averageScore}/10</div>
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>#{i + 1}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ExerciseSelector({ exercises, selectedExercises, onSave, onCancel }) {
  const [selected, setSelected] = useState(new Set(selectedExercises))

  const toggleExercise = (exerciseId) => {
    const newSelected = new Set(selected)
    if (newSelected.has(exerciseId)) {
      newSelected.delete(exerciseId)
    } else {
      newSelected.add(exerciseId)
    }
    setSelected(newSelected)
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: 12 }}>
          اختر التمارين التي تريد ربطها بهذا البرنامج (يمكن تحديد أكثر من تمرين):
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '400px', overflow: 'auto' }}>
          {exercises.map((ex) => (
            <div
              key={ex.id}
              onClick={() => toggleExercise(ex.id)}
              style={{
                padding: 12,
                border: '2px solid',
                borderColor: selected.has(ex.id) ? '#646cff' : 'var(--border)',
                borderRadius: 8,
                cursor: 'pointer',
                background: selected.has(ex.id) ? 'rgba(100,108,255,0.1)' : 'var(--surface)',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={selected.has(ex.id)}
                  onChange={() => toggleExercise(ex.id)}
                  style={{ width: 18, height: 18 }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{ex.name}</div>
                  {ex.category && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{ex.category}</div>
                  )}
                  {ex.youtubeUrl && (
                    <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: 4 }}>
                      🎥 رابط يوتيوب متوفر
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button
          className="submit-btn"
          onClick={() => onSave(Array.from(selected))}
        >
          حفظ ({selected.size} تمرين)
        </button>
        <button className="btn-secondary" onClick={onCancel}>إلغاء</button>
      </div>
    </div>
  )
}


