export default function GlucoseChart({ width = 640, height = 240, data = [], unit = 'mg/dL' }) {
  const padding = { top: 20, right: 20, bottom: 30, left: 45 }
  const innerW = width - padding.left - padding.right
  const innerH = height - padding.top - padding.bottom
  
  if (!data || data.length === 0) {
    return (
      <div style={{
        width: width,
        height: height,
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: '14px'
      }}>
        لا توجد بيانات متاحة
      </div>
    )
  }
  
  const values = data.map((d) => d.value)
  const minV = Math.min(70, Math.min(...values))
  const maxV = Math.max(180, Math.max(...values))
  const range = maxV - minV || 1
  
  const x = (i) => (i / Math.max(1, data.length - 1)) * innerW
  const y = (v) => innerH - ((v - minV) / range) * innerH
  
  // Create smooth path with curve
  const createPath = () => {
    if (data.length === 0) return ''
    if (data.length === 1) return `M ${padding.left + x(0)} ${padding.top + y(data[0].value)}`
    
    let path = `M ${padding.left + x(0)} ${padding.top + y(data[0].value)}`
    for (let i = 1; i < data.length; i++) {
      const prevX = padding.left + x(i - 1)
      const prevY = padding.top + y(data[i - 1].value)
      const currX = padding.left + x(i)
      const currY = padding.top + y(data[i].value)
      const midX = (prevX + currX) / 2
      path += ` Q ${prevX} ${prevY}, ${midX} ${(prevY + currY) / 2} T ${currX} ${currY}`
    }
    return path
  }

  const gridY = [minV, (minV + maxV) / 2, maxV]
  
  // Safe zone areas
  const safeZoneTop = y(180)
  const safeZoneBottom = y(70)

  return (
    <div style={{ position: 'relative', width: width, height: height }}>
      <svg width={width} height={height} role="img" aria-label={`Glucose trend (${unit})`} style={{ display: 'block' }}>
        {/* Background with glass effect */}
        <defs>
          <linearGradient id="safeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.1)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0.05)" />
          </linearGradient>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(100, 108, 255, 0.3)" />
            <stop offset="100%" stopColor="rgba(100, 108, 255, 0.05)" />
          </linearGradient>
        </defs>
        
        {/* Chart background */}
        <rect 
          x={padding.left} 
          y={padding.top} 
          width={innerW} 
          height={innerH} 
          fill="rgba(255, 255, 255, 0.08)"
          backdropFilter="blur(10px)"
          rx="8" 
          ry="8"
        />
        
        {/* Safe zone indicator */}
        <rect 
          x={padding.left} 
          y={padding.top + safeZoneTop} 
          width={innerW} 
          height={safeZoneBottom - safeZoneTop} 
          fill="url(#safeGradient)"
          rx="8"
        />
        
        {/* Grid lines */}
        {gridY.map((gv, idx) => (
          <g key={idx}>
            <line
              x1={padding.left}
              x2={padding.left + innerW}
              y1={padding.top + y(gv)}
              y2={padding.top + y(gv)}
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth="1"
              strokeDasharray={idx === 1 ? "0" : "4,4"}
            />
            <text 
              x={padding.left - 10} 
              y={padding.top + y(gv) + 4} 
              fontSize="11" 
              fill="rgba(255, 255, 255, 0.8)"
              textAnchor="end"
              fontWeight="500"
            >
              {Math.round(gv)}
            </text>
          </g>
        ))}
        
        {/* Area under curve */}
        {data.length > 0 && (
          <path
            d={createPath() + ` L ${padding.left + x(data.length - 1)} ${padding.top + innerH} L ${padding.left} ${padding.top + innerH} Z`}
            fill="url(#areaGradient)"
            opacity="0.6"
          />
        )}
        
        {/* Main line */}
        {data.length > 0 && (
          <path 
            d={createPath()} 
            fill="none" 
            stroke="rgba(255, 255, 255, 0.9)" 
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        
        {/* Data points */}
        {data.map((p, i) => (
          <g key={i}>
            <circle 
              cx={padding.left + x(i)} 
              cy={padding.top + y(p.value)} 
              r="4" 
              fill="white"
              stroke="rgba(100, 108, 255, 0.8)"
              strokeWidth="2"
              style={{ cursor: 'pointer' }}
            />
            {/* Hover tooltip area */}
            <circle 
              cx={padding.left + x(i)} 
              cy={padding.top + y(p.value)} 
              r="8" 
              fill="transparent"
              style={{ cursor: 'pointer' }}
            />
          </g>
        ))}
        
        {/* Unit label */}
        <text 
          x={padding.left} 
          y={height - 10} 
          fontSize="11" 
          fill="rgba(255, 255, 255, 0.7)"
          fontWeight="500"
        >
          {unit}
        </text>
      </svg>
    </div>
  )
}


