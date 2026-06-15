const STATUS_COLOR = {
  idle: '#3a5a7a',
  thinking: '#ffaa00',
  working: '#00d4ff',
  reviewing: '#bb88ff',
  done: '#00ff88',
  error: '#ff4444',
}

const STATUS_LABEL = {
  idle: 'STANDBY',
  thinking: 'PROCESSING',
  working: 'EXECUTING',
  reviewing: 'REVIEWING',
  done: 'COMPLETE',
  error: 'ERROR',
}

export default function AgentPanel({ role, config, state, isSelected, onClick }) {
  const color = STATUS_COLOR[state.status] || STATUS_COLOR.idle
  const isActive = ['thinking', 'working', 'reviewing'].includes(state.status)

  return (
    <div
      className={`agent-panel ${state.status} ${isSelected ? 'selected' : ''}`}
      style={{ '--agent-color': color }}
      onClick={onClick}
    >
      <div className="agent-header">
        <span className="agent-icon">{config.icon}</span>
        <span className="agent-name">{config.name.toUpperCase()}</span>
        <span className={`agent-badge status-${state.status}`}>
          {STATUS_LABEL[state.status] || state.status.toUpperCase()}
        </span>
      </div>

      <p className="agent-desc">{config.description}</p>

      <div className="agent-output-preview">
        {state.output ? (
          <span>{state.output.slice(0, 120)}{state.output.length > 120 ? '…' : ''}</span>
        ) : (
          <span className="dim">— awaiting directive —</span>
        )}
      </div>

      <div className="agent-footer">
        <span className="click-hint">↗ INSPECT</span>
        {isActive && <span className="pulse-dot" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />}
      </div>
    </div>
  )
}
