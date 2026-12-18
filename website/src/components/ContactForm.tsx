import { useState, type FormEvent } from 'react'
import { Copy, Mail } from 'lucide-react'

import { feedbackTopics } from '../config/feedback.mjs'
import { site } from '../config/site'

export default function ContactForm() {
  const [status, setStatus] = useState('')

  const [sending, setSending] = useState(false)

  async function sendFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const message = String(data.get('message') ?? '').trim()
    if (!message) {
      setStatus('Enter a message before sending.')
      return
    }
    setSending(true)
    setStatus('Sending feedback…')
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: data.get('topic'), message }),
        signal: AbortSignal.timeout(15000),
      })
      if (response.status === 404 || !response.headers.get('Content-Type')?.includes('application/json')) {
        setStatus('Online feedback is unavailable on this site right now. Your message is still here.')
        return
      }
      const result = await response.json()
      if (!response.ok || result?.error !== null) {
        setStatus(
          typeof result?.error === 'string'
            ? result.error + ' Your message is still here.'
            : 'Feedback could not be sent. Your message is still here. Try again later.',
        )
        return
      }
      form.reset()
      setStatus('Thanks. Your feedback was sent.')
    } catch {
      setStatus('Feedback could not be sent. Your message is still here. Try again later.')
    } finally {
      setSending(false)
    }
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(site.email)
      setStatus('Email address copied.')
    } catch {
      setStatus('Select and copy the email address above.')
    }
  }

  return (
    <section aria-labelledby="contact-message">
      <h2 id="contact-message">Write to GeoDock</h2>
      <p>
        Send feedback directly from this page. No email address is required. Please leave out private locations and
        personal details.
      </p>
      <form className="contact-form" onSubmit={sendFeedback}>
        <label>
          Topic
          <select name="topic" disabled={sending}>
            {feedbackTopics.map(topic => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
        </label>
        <label>
          Message
          <textarea name="message" rows={5} maxLength={1500} required disabled={sending} />
        </label>
        <div className="contact-actions">
          <button type="submit" className="primary" disabled={sending}>
            <Mail aria-hidden="true" /> {sending ? 'Sending…' : 'Send feedback'}
          </button>
          <button type="button" className="secondary" onClick={copyAddress}>
            <Copy aria-hidden="true" /> Copy email address
          </button>
        </div>
        <p role="status">{status}</p>
      </form>
    </section>
  )
}
