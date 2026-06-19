import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export async function generateCircleCoaching(
  circleName: string,
  goalDescription: string,
  recentDrops: Array<{ member: string; content: string; date: string }>
): Promise<string> {
  const dropsContext = recentDrops
    .map(d => `${d.member} (${d.date}): "${d.content}"`)
    .join('\n')

  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    messages: [
      {
        role: 'user',
        content: `You are the AI coach for a small accountability circle called "${circleName}" working on: ${goalDescription}.

Here are their recent daily check-ins:
${dropsContext}

Provide a brief (2-3 sentence) group coaching insight. Observe patterns across the whole circle, not individuals. Be warm, specific, and actionable. Use British English.`,
      },
    ],
  })

  return message.content[0].type === 'text' ? message.content[0].text : ''
}
