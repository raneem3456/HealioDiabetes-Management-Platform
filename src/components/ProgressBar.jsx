export default function ProgressBar({ label, current, target, unit = '' }) {
  const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
        <span>{label}</span>
        <span>{current} / {target} {unit}</span>
      </div>
      <div style={{ width: '100%', height: 8, background: 'rgba(0,0,0,0.06)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${percent}%`, height: '100%', background: percent >= 100 ? '#10b981' : percent >= 70 ? '#646cff' : '#f59e0b', transition: 'width 0.3s' }} />
      </div>
      <div className="helper" style={{ fontSize: 11 }}>{percent}%</div>
    </div>
  )
}

