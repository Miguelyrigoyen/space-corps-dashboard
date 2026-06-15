import { useState } from 'react'
import AgentPanel from './AgentPanel'
import MissionLog from './MissionLog'
import { AGENT_ROLES, runMission } from '../agents/agentRunner'

const DEFAULT_TASK =
  'Research deep-space burial and cryopreservation partners — identify Alcor leadership contacts, rocket launch providers (SpaceX, Rocket Lab, United Launch Alliance), and potential orbital facility technical collaborators. Summarize findings with actionable next steps for Space Corps.'

const EMPTY_STATES = () => ({
  ceo: { status: 'idle', output: '', logs: [] },
  planner: { status: 'idle', output: '', logs: [] },
  worker: { status: 'idle', output: '', logs: [] },
  checker: { status: 'idle', output: '', logs: [] },
})

export default function CommandDeck() {
  const [agents, setAgents] = useState(EMPTY_STATES())
  const [logs, setLogs] = useState([])
  const [selected, setSelected] = useState(null)
  const [running, setRunning] = useState(false)
  const [task, setTask] = useState(DEFAULT_TASK)

  function addLog(message, type = 'info') {
    setLogs(prev => [...prev, { message, type, ts: new Date().toLocaleTimeString() }])
  }

  function handleAgentUpdate(role, status, output) {
    setAgents(prev => ({
      ...prev,
      [role]: {
        status,
        output,
        logs: [...prev[role].logs, { status, output, ts: new Date().toLocaleTimeString() }],
      },
    }))
    if (output) {
      addLog(`[${AGENT_ROLES[role].name}] ${status} — ${output.slice(0, 80)}…`, status === 'done' ? 'success' : 'info')
    } else {
      addLog(`[${AGENT_ROLES[role].name}] ${status}…`, 'info')
    }
  }

  async function handleLaunch() {
    if (running) return
    setRunning(true)
    setAgents(EMPTY_STATES())
    setLogs([])
    addLog('MISSION INITIATED: ' + task.slice(0, 70) + '…', 'launch')

    try {
      await runMission({ task, onAgentUpdate: handleAgentUpdate })
      addLog('MISSION COMPLETE — all agents nominal.', 'success')
    } catch (err) {
      addLog('MISSION ERROR: ' + err.message, 'error')
    }

    setRunning(false)
  }

  const selectedAgent = selected && agents[selected]

  return (
    <div className="command-deck">
      <header className="deck-header">
        <div>
          <span className="header-tag">SPACE CORPS</span>
          <h1 className="deck-title">COMMAND DECK</h1>
        </div>
        <div className="header-status">
          <span className={`status-dot ${running ? 'active' : ''}`} />
          {running ? 'MISSION ACTIVE' : 'STANDBY'}
        </div>
        <div className="header-time">{new Date().toUTCString().replace('GMT', 'UTC')}</div>
      </header>

      <div className="deck-main">
        <div className="agents-grid">
          {Object.entries(AGENT_ROLES).map(([role, config]) => (
            <AgentPanel
              key={role}
              role={role}
              config={config}
              state={agents[role]}
              isSelected={selected === role}
              onClick={() => setSelected(selected === role ? null : role)}
            />
          ))}
        </div>

        <div className="mission-controls">
          <div className="task-input-wrap">
            <label className="task-label">MISSION OBJECTIVE</label>
            <textarea
              className="task-input"
              value={task}
              onChange={e => setTask(e.target.value)}
              rows={3}
              disabled={running}
            />
          </div>
          <button className={`launch-btn ${running ? 'running' : ''}`} onClick={handleLaunch} disabled={running}>
            {running ? '⟳  MISSION IN PROGRESS…' : '▶  LAUNCH MISSION'}
          </button>
        </div>

        <MissionLog logs={logs} />
      </div>

      {selected && selectedAgent && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="detail-panel" onClick={e => e.stopPropagation()}>
            <div className="detail-header">
              <span>{AGENT_ROLES[selected].icon}  {AGENT_ROLES[selected].name.toUpperCase()}</span>
              <button className="close-btn" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="detail-status">
              STATUS:{' '}
              <span className={`status-${selectedAgent.status}`}>
                {selectedAgent.status.toUpperCase()}
              </span>
            </div>

            <div className="detail-section">
              <label>OUTPUT</label>
              <pre>{selectedAgent.output || '— awaiting task —'}</pre>
            </div>

            {selectedAgent.logs.length > 0 && (
              <div className="detail-section">
                <label>LOG HISTORY</label>
                {selectedAgent.logs.map((entry, i) => (
                  <div key={i} className="detail-log-row">
                    <span className="dim">{entry.ts}</span>
                    <span className={`status-${entry.status}`}>[{entry.status}]</span>
                    <span>{entry.output.slice(0, 140)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
