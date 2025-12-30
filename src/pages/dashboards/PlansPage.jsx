import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

function PlansPage() {
  const { user } = useAuth()
  const [plans, setPlans] = useState({ treatment: [], dietary: [], exercise: [] })
  const [loading, setLoading] = useState(true)
  const [exerciseDetails, setExerciseDetails] = useState({}) // { exerciseId: exerciseDetails }

  useEffect(() => {
    if (user?.email) {
      loadPlans()
    }
  }, [user?.email])

  const loadPlans = async () => {
    if (!user?.email) return
    setLoading(true)
    try {
      const res = await fetch(`/api/patient/plans?patientEmail=${encodeURIComponent(user.email)}`)
      const data = await res.json()
      setPlans(data || { treatment: [], dietary: [], exercise: [] })
      
      // Load exercise details for all exercise plans
      const allExerciseIds = []
      if (data?.exercise) {
        data.exercise.forEach(plan => {
          if (plan.exercises && Array.isArray(plan.exercises)) {
            allExerciseIds.push(...plan.exercises)
          }
        })
      }
      
      if (allExerciseIds.length > 0) {
        try {
          const exerciseRes = await fetch('/api/coach/exercises/by-ids', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ exerciseIds: allExerciseIds })
          })
          const exerciseData = await exerciseRes.json()
          const detailsMap = {}
          exerciseData.forEach(ex => {
            detailsMap[ex.id] = ex
          })
          setExerciseDetails(detailsMap)
        } catch (err) {
          console.error('Failed to load exercise details:', err)
        }
      }
    } catch (err) {
      console.error('Failed to load plans:', err)
      setPlans({ treatment: [], dietary: [], exercise: [] })
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div style={{ direction: 'rtl', padding: '40px', textAlign: 'center' }}>
        <div className="helper">جاري تحميل الخطط...</div>
      </div>
    )
  }

  const totalPlans = plans.treatment.length + plans.dietary.length + plans.exercise.length

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>الخطط</h1>
        <button
          onClick={loadPlans}
          className="btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.9rem' }}
        >
          🔄 تحديث
        </button>
      </div>

      {totalPlans === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '80px 20px',
          color: 'var(--muted)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: 16 }}>📋</div>
          <h3 style={{ fontSize: 20, marginBottom: 8 }}>لا توجد خطط متاحة حالياً</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
            سيتم إضافة الخطط من قبل الطبيب وأخصائي التغذية والكوتش قريباً
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Treatment Plans */}
          {plans.treatment.length > 0 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>💊</span>
                <span>خطط العلاج</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--muted)' }}>
                  ({plans.treatment.length})
                </span>
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                {plans.treatment.map((plan) => (
                  <div
                    key={plan.id}
                    className="surface-card"
                    style={{
                      padding: 24,
                      border: '2px solid rgba(100,108,255,0.2)',
                      borderRadius: 16,
                      background: 'linear-gradient(135deg, rgba(100,108,255,0.05) 0%, rgba(100,108,255,0.02) 100%)',
                      transition: 'all 0.2s',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)'
                      e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)'
                      e.currentTarget.style.borderColor = 'rgba(100,108,255,0.4)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = 'var(--shadow)'
                      e.currentTarget.style.borderColor = 'rgba(100,108,255,0.2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        flexShrink: 0
                      }}>💊</div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, marginBottom: 4 }}>
                          {plan.title}
                        </h3>
                        <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>
                          {plan.from}
                        </div>
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '0.95rem', 
                      fontWeight: 500,
                      marginBottom: 8,
                      color: 'var(--text)'
                    }}>
                      {plan.subtitle}
                    </div>
                    <div style={{ 
                      fontSize: '0.9rem', 
                      color: 'var(--muted)',
                      lineHeight: '1.6',
                      marginBottom: 12,
                      whiteSpace: 'pre-line'
                    }}>
                      {plan.description}
                    </div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: 'var(--muted)',
                      borderTop: '1px solid var(--border)',
                      paddingTop: 12,
                      marginTop: 12
                    }}>
                      📅 {formatDate(plan.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dietary Plans */}
          {plans.dietary.length > 0 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>🥗</span>
                <span>الخطط الغذائية</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--muted)' }}>
                  ({plans.dietary.length})
                </span>
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                {plans.dietary.map((plan) => (
                  <div
                    key={plan.id}
                    className="surface-card"
                    style={{
                      padding: 24,
                      border: '2px solid rgba(16,185,129,0.2)',
                      borderRadius: 16,
                      background: 'linear-gradient(135deg, rgba(16,185,129,0.05) 0%, rgba(16,185,129,0.02) 100%)',
                      transition: 'all 0.2s',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)'
                      e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)'
                      e.currentTarget.style.borderColor = 'rgba(16,185,129,0.4)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = 'var(--shadow)'
                      e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                      <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        flexShrink: 0
                      }}>🥗</div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, marginBottom: 4 }}>
                          {plan.title}
                        </h3>
                        <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>
                          {plan.from}
                        </div>
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '0.95rem', 
                      fontWeight: 500,
                      marginBottom: 8,
                      color: 'var(--text)'
                    }}>
                      {plan.subtitle}
                    </div>
                    {plan.calories && (
                      <div style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        background: 'rgba(16,185,129,0.1)',
                        color: '#059669',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        marginBottom: 12
                      }}>
                        🔥 {plan.calories} سعرة حرارية
                      </div>
                    )}
                    <div style={{ 
                      fontSize: '0.9rem', 
                      color: 'var(--muted)',
                      lineHeight: '1.6',
                      marginBottom: 12,
                      whiteSpace: 'pre-line'
                    }}>
                      {plan.description}
                    </div>
                    {plan.meals && plan.meals.length > 0 && (
                      <div style={{ 
                        marginTop: 12,
                        padding: 12,
                        background: 'rgba(16,185,129,0.05)',
                        borderRadius: 8,
                        border: '1px solid rgba(16,185,129,0.1)'
                      }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>الوجبات الموصى بها:</div>
                        <ul style={{ margin: 0, paddingRight: 20, fontSize: '0.85rem', color: 'var(--muted)' }}>
                          {plan.meals.map((meal, idx) => (
                            <li key={idx} style={{ marginBottom: 4 }}>{meal}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: 'var(--muted)',
                      borderTop: '1px solid var(--border)',
                      paddingTop: 12,
                      marginTop: 12
                    }}>
                      📅 {formatDate(plan.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exercise Plans */}
          {plans.exercise.length > 0 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>🏃</span>
                <span>خطط التمارين</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--muted)' }}>
                  ({plans.exercise.length})
                </span>
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 20 }}>
                {plans.exercise.map((plan) => (
                  <ExercisePlanCard key={plan.id} plan={plan} formatDate={formatDate} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ExercisePlanCard({ plan, formatDate }) {
  const [expandedExercise, setExpandedExercise] = useState(null)

  return (
    <div
      className="surface-card"
      style={{
        padding: 24,
        border: '2px solid rgba(245,158,11,0.2)',
        borderRadius: 16,
        background: 'linear-gradient(135deg, rgba(245,158,11,0.05) 0%, rgba(245,158,11,0.02) 100%)',
        transition: 'all 0.2s',
        position: 'relative'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)'
        e.currentTarget.style.borderColor = 'rgba(245,158,11,0.4)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'var(--shadow)'
        e.currentTarget.style.borderColor = 'rgba(245,158,11,0.2)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
        <div style={{
          width: 48,
          height: 48,
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          flexShrink: 0
        }}>🏃</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, marginBottom: 4 }}>
            {plan.title}
          </h3>
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>
            {plan.from}
          </div>
        </div>
      </div>
      <div style={{ 
        fontSize: '0.95rem', 
        fontWeight: 500,
        marginBottom: 8,
        color: 'var(--text)'
      }}>
        {plan.subtitle}
      </div>
      {plan.weeklyTargetMinutes && (
        <div style={{
          display: 'inline-block',
          padding: '4px 12px',
          borderRadius: '12px',
          background: 'rgba(245,158,11,0.1)',
          color: '#d97706',
          fontSize: '0.8rem',
          fontWeight: 500,
          marginBottom: 12
        }}>
          ⏱️ {plan.weeklyTargetMinutes} دقيقة أسبوعياً
        </div>
      )}
      <div style={{ 
        fontSize: '0.9rem', 
        color: 'var(--muted)',
        lineHeight: '1.6',
        marginBottom: 12,
        whiteSpace: 'pre-line'
      }}>
        {plan.description}
      </div>
      
      {/* Exercises List */}
      {plan.exercises && plan.exercises.length > 0 && (
        <div style={{ 
          marginTop: 16,
          padding: 16,
          background: 'rgba(245,158,11,0.05)',
          borderRadius: 12,
          border: '1px solid rgba(245,158,11,0.1)'
        }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>
            التمارين الموصى بها ({plan.exercises.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {plan.exercises.map((exerciseId) => (
              <ExerciseItem
                key={exerciseId}
                exerciseId={exerciseId}
                expanded={expandedExercise === exerciseId}
                onToggle={() => setExpandedExercise(expandedExercise === exerciseId ? null : exerciseId)}
              />
            ))}
          </div>
        </div>
      )}
      
      <div style={{ 
        fontSize: '0.75rem', 
        color: 'var(--muted)',
        borderTop: '1px solid var(--border)',
        paddingTop: 12,
        marginTop: 12
      }}>
        📅 {formatDate(plan.createdAt)}
      </div>
    </div>
  )
}

function ExerciseItem({ exerciseId, expanded, onToggle }) {
  const [exercise, setExercise] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (expanded && !exercise) {
      setLoading(true)
      fetch(`/api/coach/exercises/by-ids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exerciseIds: [exerciseId] })
      })
        .then(r => r.json())
        .then(data => {
          if (data && data.length > 0) {
            setExercise(data[0])
          }
        })
        .catch(err => console.error('Failed to load exercise:', err))
        .finally(() => setLoading(false))
    }
  }, [expanded, exerciseId, exercise])

  return (
    <div
      style={{
        padding: 12,
        background: 'var(--surface)',
        borderRadius: 8,
        border: '1px solid var(--border)',
        cursor: 'pointer',
        transition: 'all 0.2s'
      }}
      onClick={onToggle}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          {loading ? (
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>جاري التحميل...</div>
          ) : exercise ? (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{exercise.name}</div>
              {exercise.category && (
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{exercise.category}</div>
              )}
            </>
          ) : (
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>تمرين #{exerciseId}</div>
          )}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
          {expanded ? '▼' : '▶'}
        </div>
      </div>
      
      {expanded && exercise && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          {exercise.description && (
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 12, lineHeight: '1.6' }}>
              {exercise.description}
            </div>
          )}
          
          {exercise.youtubeUrl && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                🎥 فيديو التمرين:
              </div>
              <div style={{
                position: 'relative',
                width: '100%',
                paddingBottom: '56.25%', // 16:9 aspect ratio
                borderRadius: 8,
                overflow: 'hidden',
                background: '#000'
              }}>
                <iframe
                  src={exercise.youtubeUrl}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none'
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={exercise.name}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PlansPage

