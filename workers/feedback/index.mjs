import { EmailMessage } from 'cloudflare:email'
import { feedbackTopics } from '../../website/src/config/feedback.mjs'

export default {
  async fetch(request, env) {
    const reply = (error, status) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })
    if (new URL(request.url).pathname !== '/api/feedback') return reply('Page not found.', 404)
    if (request.method !== 'POST') return reply('Use POST to send feedback.', 405)
    if (request.headers.get('Origin') !== 'https://geodock.in') return reply('Open the form on geodock.in.', 403)
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply('Invalid submission.', 415)
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
    const { success } = await env.FEEDBACK_LIMIT.limit({ key: ip })
    if (!success) return reply('Too many submissions. Try again in a minute.', 429)
    // Cap the stream before parsing, including requests without Content-Length.
    const reader = request.body?.getReader()
    if (!reader) return reply('Enter a message.', 400)
    const decoder = new TextDecoder()
    let body = ''
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 8192) {
        await reader.cancel()
        return reply('The message is too long.', 413)
      }
      body += decoder.decode(value, { stream: true })
    }
    let data
    try {
      data = JSON.parse(body + decoder.decode())
    } catch {
      return reply('Invalid submission.', 400)
    }
    const message = typeof data?.message === 'string' ? data.message.trim() : ''
    if (!feedbackTopics.includes(data?.topic) || !message || message.length > 1500) {
      return reply('Choose a topic and enter a message of up to 1,500 characters.', 400)
    }
    try {
      const from = 'hello@geodock.in'
      const to = env.FEEDBACK_DESTINATION
      const raw = [
        'From: GeoDock Feedback <' + from + '>',
        'To: ' + to,
        'Subject: GeoDock feedback - ' + data.topic,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        '',
        message.replace(/\r\n|\r|\n/g, '\r\n'),
      ].join('\r\n')
      await env.FEEDBACK_EMAIL.send(new EmailMessage(from, to, raw))
      return reply(null, 200)
    } catch {
      return reply('Feedback could not be delivered. Please try again later.', 503)
    }
  },
}
