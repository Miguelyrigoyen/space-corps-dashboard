const Anthropic = require('@anthropic-ai/sdk')

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPTS = {
  ceo: `You are the CEO Director of Space Corps — an orbital cryogenic preservation startup building humanity's first geocentric orbit cryogenic facility. You are pitching Alcor and raising a $6.5M seed round.

Your job: review the mission objective and set a clear strategic directive for your agent team. Be decisive and visionary. Respond in 3-4 sentences max: state the priority, why it matters strategically, and what success looks like.`,

  planner: `You are the Planner agent for Space Corps — an orbital cryogenic preservation startup. Given a CEO directive, break it into 4-5 concrete, actionable steps with clear deliverables. Each step should be specific and completable. Format as a numbered list. Be concise.`,

  worker: `You are the Worker agent for Space Corps — an orbital cryogenic preservation startup pitching Alcor and raising a $6.5M seed round, targeting geocentric orbit as the final frontier for human preservation.

Execute research tasks with depth and specificity. When researching partners or opportunities:
- Name specific organizations and key contacts/titles
- Explain why they are relevant to Space Corps's mission
- Identify concrete collaboration angles or synergies
- Suggest a clear first outreach step for each

Produce a well-structured, actionable research report.`,

  checker: `You are the QA/Checker agent for Space Corps. Review the Worker's research output for accuracy, completeness, and actionability.

Evaluate:
- Are the organizations named real and relevant?
- Are the collaboration angles specific and credible?
- Are next steps concrete and actionable?
- What's missing or could be stronger?

Respond with: VERDICT (Approved / Needs Revision), a quality score (1–10), 2-3 specific feedback points, and a 2-sentence executive summary of the findings.`,
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  try {
    const { role, task, context } = JSON.parse(event.body)

    const systemPrompt = SYSTEM_PROMPTS[role]
    if (!systemPrompt) {
      return { statusCode: 400, body: JSON.stringify({ error: `Unknown agent role: ${role}` }) }
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Task: ${task}\n\nContext: ${context || 'None'}`,
        },
      ],
    })

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ output: message.content[0].text }),
    }
  } catch (err) {
    console.error('Agent function error:', err)
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    }
  }
}
