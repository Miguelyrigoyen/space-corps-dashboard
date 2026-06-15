import { useEffect, useRef } from 'react'

const TYPE_COLOR = {
  info: '#3a5a7a',
  success: '#00ff88',
  error: '#ff4444',
  launch: '#ffaa00',
}

export default function MissionLog({ logs }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  return (
    <div className="mission-log">
      <div className="log-header">MISSION LOG</div>
      <div className="log-body">
        {logs.length === 0 ? (
          <div className="dim" style={{ fontStyle: 'italic', fontSize: 12 }}>— no activity yet —</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="log-line" style={{ color: TYPE_COLOR[log.type] || TYPE_COLOR.info }}>
              <span className="log-ts">[{log.ts}]</span>
              <span> {log.message}</span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  )
}
