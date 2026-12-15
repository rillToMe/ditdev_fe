'use client'

import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUp, ArrowUpRight, RotateCcw, Send, X } from 'lucide-react'
import { SITE, SOCIALS } from '../data/site'
import type { ChatMessage, ChatResponse } from '../types/api'
import './contact.css'

const Markdown = lazy(() => import('react-markdown'))
const chatId = 'changli-chat'
const suggestions = ['What games has Adit built?', 'What tools does Adit use?', 'Where did Adit study?']

type Turn = Pick<ChatMessage, 'role' | 'content'>

async function send(endpoint: 'contact' | 'chat', body: object) {
  try {
    const response = await fetch('/api/' + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data: Partial<ChatResponse> = await response.json()
    if (response.status === 429) return { error: 'Too many requests. Please try again later.' }
    if (response.ok && data.success) return { success: true as const, reply: data.reply }
    if (response.status === 400 && data.message) return { error: data.message }
  } catch {
    // The form preserves its draft when the connection fails.
  }
  return { error: endpoint === 'chat' ? 'Changli AI is unavailable. Try again later.' : 'Delivery could not be confirmed.' }
}

function ChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="currentColor">
      <path d="M4 2h14v2h2v11h-2v2H9v2H7v2H5v-4H4v-2H2V4h2Z" />
      <path d="M7 7h2v5H7zm6 0h2v5h-2z" fill="white" />
    </svg>
  )
}

// Both the introduction and the contact section open this page's shared conversation.
export function AskAdit({ className = '' }: { className?: string }) {
  return (
    <button
      type="button" className={'btn btn-light ask-adit ' + className} aria-haspopup="dialog" aria-controls={chatId}
      onClick={({ currentTarget }) => {
        const chat = document.getElementById(chatId) as HTMLDialogElement
        chat.dataset.section = currentTarget.closest('section')?.id ?? ''
        chat.showModal()
        chat.querySelector('input')?.focus({ preventScroll: true })
      }}
    >
      <ChatIcon /> Ask Changli AI
    </button>
  )
}

function Conversation() {
  const dialog = useRef<HTMLDialogElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [turns, pending, error])

  async function ask(text: string) {
    const content = text.trim()
    if (!content || pending) return
    const messages: Turn[] = [...turns.slice(-19), { role: 'user', content }]
    setError('')
    setPending(content)
    setQuestion('')
    field.current?.focus()
    const result = await send('chat', { messages, currentSection: dialog.current?.dataset.section })
    if (result.reply) {
      setTurns([...messages.slice(-19), { role: 'assistant', content: result.reply }])
    } else {
      setError(result.error || 'No answer received. Please try again.')
      setQuestion(content)
    }
    setPending('')
  }

  function reset() {
    setTurns([])
    setQuestion('')
    setError('')
    field.current?.focus()
  }

  return (
    <dialog ref={dialog} id={chatId} className="conversation" aria-labelledby="chat-title"
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <div className="conversation-panel">
        <div className="conversation-heading">
          <ChatIcon />
          <strong id="chat-title">Changli AI</strong>
          <button type="button" onClick={reset} disabled={!!pending} aria-label="Clear conversation" title="Clear conversation">
            <RotateCcw size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close chat">
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="chat-log" ref={log} role="log" aria-label="Conversation" tabIndex={0}>
          <p className="chat-answer">Hi, I’m Changli, Adit’s AI assistant. What would you like to know about his work?</p>
          {turns.map(({ role, content }, i) => role === 'user' ? (
            <p className="chat-question" key={i}>{content}</p>
          ) : (
            <div className="chat-answer" key={i}>
              <Suspense fallback={content}>
                <Markdown skipHtml disallowedElements={['img']} components={{
                  a: ({ href, children }) => href ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <span>{children}</span>,
                }}>{content}</Markdown>
              </Suspense>
            </div>
          ))}
          {pending && <>
            <p className="chat-question">{pending}</p>
            <p className="chat-answer chat-wait">
              Changli is typing
              <span className="typing-dots" aria-hidden="true"><span /><span /><span /></span>
            </p>
          </>}
          {error && <p className="delivery-error">{error} You can also <a href={'mailto:' + SITE.email}>email Adit</a>.</p>}
          {!turns.length && !pending && !error && suggestions.map(q => (
            <button className="chat-prompt" key={q} type="button" onClick={() => ask(q)}>{q}</button>
          ))}
        </div>
        <form className="chat-form" onSubmit={e => { e.preventDefault(); void ask(question) }}>
          <input ref={field} value={question} onChange={e => setQuestion(e.target.value)} readOnly={!!pending}
            maxLength={500} aria-label="Your question" placeholder="Ask about Adit…" required />
          <button type="submit" aria-label="Send question" disabled={!!pending || !question.trim()}>
            <ArrowUp size={20} aria-hidden="true" />
          </button>
        </form>
      </div>
    </dialog>
  )
}

function MessageForm() {
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const [draftUrl, setDraftUrl] = useState('')

  function clearFeedback() {
    setStatus('')
    setDraftUrl('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const value = (key: string) => String(fields.get(key) ?? '').trim()
    const [name, email, message] = ['name', 'email', 'message'].map(value)
    if (!name || !message) {
      setStatus('Please enter your name and a message.')
      return
    }
    clearFeedback()
    setSending(true)
    const result = await send('contact', { name, email, message })
    if (result.success) {
      form.reset()
      setStatus('Message sent. Thanks for getting in touch!')
    } else {
      const body = [message, '', name, email].join('\n')
      setDraftUrl('mailto:' + SITE.email + '?subject=Portfolio%20inquiry&body=' + encodeURIComponent(body))
      setStatus(result.error)
    }
    setSending(false)
  }

  return (
    <form className="message-form" onSubmit={submit} onInput={clearFeedback} data-reveal="" aria-label="Contact Adit">
      <label>Your name<input name="name" autoComplete="name" required readOnly={sending} /></label>
      <label>Email address<input type="email" name="email" pattern=".+@.+[.].+" title="Enter an address like you@example.com" autoComplete="email" required readOnly={sending} /></label>
      <label className="message-body">Message<textarea name="message" rows={4} maxLength={2000} required readOnly={sending} /></label>
      <div className="message-controls">
        <button className="btn" type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Send message'} <Send aria-hidden="true" size={17} />
        </button>
        <p role="status" className={draftUrl ? 'delivery-error' : ''}>
          {status}{draftUrl && <> <a href={draftUrl}>Open this draft in your email app.</a></>}
        </p>
      </div>
    </form>
  )
}

export default function Contact() {
  return (
    <section id="contact" data-section="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="wrap contact-layout">
        <div className="contact-details" data-reveal="">
          <h2 id="contact-title">Let’s talk.</h2>
          <p>I’m open to freelance work and collaborations on games and websites.</p>
          <a className="contact-email" href={'mailto:' + SITE.email}>{SITE.email}</a>
          <div className="contact-socials">
            {SOCIALS.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                {label} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ))}
          </div>
          <AskAdit />
        </div>
        <MessageForm />
      </div>
      <Conversation />
    </section>
  )
}
