export default function StatCard({ title, value, hint, trend, chart }) {
  return (
    <div className="surface-card" style={{ 
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease'
    }}>
      {/* Decorative gradient overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '120px',
        height: '120px',
        background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        transform: 'translate(30px, -30px)',
        pointerEvents: 'none'
      }} />
      
      <div style={{ 
        fontSize: 14, 
        color: 'rgba(255, 255, 255, 0.85)',
        marginBottom: 12, 
        fontWeight: 600,
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
        position: 'relative',
        zIndex: 1
      }}>
        {title}
      </div>
      
      <div style={{ 
        fontSize: 36, 
        fontWeight: 700, 
        marginBottom: 8,
        color: 'white',
        textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
        position: 'relative',
        zIndex: 1
      }}>
        {value ?? '—'}
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, position: 'relative', zIndex: 1 }}>
        {trend && (
          <div style={{ 
            fontSize: 13, 
            fontWeight: 600,
            color: trend > 0 ? '#10b981' : trend < 0 ? '#ef4444' : 'rgba(255, 255, 255, 0.7)',
            padding: '4px 10px',
            borderRadius: '12px',
            background: trend > 0 ? 'rgba(16, 185, 129, 0.2)' : trend < 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            border: trend > 0 ? '1px solid rgba(16, 185, 129, 0.3)' : trend < 0 ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}>
            <span>{trend > 0 ? '↑' : trend < 0 ? '↓' : '→'}</span>
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
        {hint && (
          <div style={{ 
            fontSize: 12, 
            color: 'rgba(255, 255, 255, 0.7)',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
          }}>
            {hint}
          </div>
        )}
      </div>
      
      {chart && (
        <div style={{ 
          marginTop: 16,
          position: 'relative',
          zIndex: 1
        }}>
          {chart}
        </div>
      )}
    </div>
  )
}


