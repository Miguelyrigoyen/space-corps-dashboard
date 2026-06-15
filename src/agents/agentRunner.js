export const AGENT_ROLES = {
  ceo: {
    name: 'CEO Director',
    icon: '◈',
    description: 'Sets mission priorities and strategic directives',
  },
  planner: {
    name: 'Planner',
    icon: '◉',
    description: 'Breaks directives into actionable task steps',
  },
  worker: {
    name: 'Worker',
    icon: '◎',
    description: 'Executes research, drafting, and analysis tasks',
  },
  checker: {
    name: 'Checker / QA',
    icon: '◇',
    description: 'Reviews and validates worker output quality',
  },
}

async function callAgent({ role, task, context }) {
  const res = await fetch('/.netlify/functions/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, task, context }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }
  const data = await res.json()
  return data.output
}

export async function runMission({ task, onAgentUpdate }) {
  const PROJECT_CONTEXT =
    'Space Corps is an orbital cryogenic preservation startup building geocentric orbit cryogenic facilities. Currently pitching Alcor, raising $6.5M seed round. Mission: make deep-space preservation accessible to humanity.'

  // CEO phase
  onAgentUpdate('ceo', 'thinking', '')
  const ceoOutput = await callAgent({
    role: 'ceo',
    task: `Set the strategic directive for this mission objective: ${task}`,
    context: PROJECT_CONTEXT,
  })
  onAgentUpdate('ceo', 'done', ceoOutput)

  // Planner phase
  onAgentUpdate('planner', 'thinking', '')
  const plannerOutput = await callAgent({
    role: 'planner',
    task: `Create an execution plan for this CEO directive: ${ceoOutput}`,
    context: `Mission objective: ${task}`,
  })
  onAgentUpdate('planner', 'done', plannerOutput)

  // Worker phase
  onAgentUpdate('worker', 'working', '')
  const workerOutput = await callAgent({
    role: 'worker',
    task,
    context: `CEO Directive: ${ceoOutput}\n\nExecution Plan:\n${plannerOutput}`,
  })
  onAgentUpdate('worker', 'done', workerOutput)

  // Checker phase
  onAgentUpdate('checker', 'reviewing', '')
  const checkerOutput = await callAgent({
    role: 'checker',
    task: `Review this research output:\n\n${workerOutput}`,
    context: `Original mission objective: ${task}`,
  })
  onAgentUpdate('checker', 'done', checkerOutput)

  return { ceoOutput, plannerOutput, workerOutput, checkerOutput }
}
