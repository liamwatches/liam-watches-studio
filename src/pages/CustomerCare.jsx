
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Send,
  MessageCircle,
  Headphones,
  ShieldCheck,
  LoaderCircle,
  LockKeyhole,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function CustomerCare() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    const saved = sessionStorage.getItem('liam_support_session')

    if (saved) {
      try {
        setConversation(JSON.parse(saved))
      } catch {
        sessionStorage.removeItem('liam_support_session')
      }
    }
  }, [])

  async function loadMessages() {
    if (!conversation) return

    const { data, error } = await supabase.rpc(
      'get_support_messages',
      {
        p_reference: conversation.reference,
        p_access_key: conversation.accessKey,
      }
    )

    if (error) {
      setError(error.message)
      return
    }

    setMessages(data || [])
  }

  useEffect(() => {
    if (!conversation) return

    loadMessages()

    const timer = setInterval(loadMessages, 5000)

    return () => clearInterval(timer)
  }, [conversation])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function startConversation(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error } = await supabase.rpc(
      'create_support_conversation',
      {
        p_name: name,
        p_email: email,
        p_message: message,
      }
    )

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    const session = {
      reference: data[0].conversation_reference,
      accessKey: data[0].customer_access_key,
    }

    sessionStorage.setItem(
      'liam_support_session',
      JSON.stringify(session)
    )

    setConversation(session)
    setMessage('')
    setLoading(false)
  }

  async function sendMessage(e) {
    e.preventDefault()

    if (!reply.trim()) return

    setSending(true)
    setError('')

    const { error } = await supabase.rpc(
      'send_support_message',
      {
        p_reference: conversation.reference,
        p_access_key: conversation.accessKey,
        p_message: reply,
      }
    )

    if (error) {
      setError(error.message)
    } else {
      setReply('')
      await loadMessages()
    }

    setSending(false)
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-[#071b35] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <a href="/" className="text-xl font-bold tracking-wider">
            LIAM <span className="text-blue-400">WATCHES</span>
          </a>

          <a
            href="/"
            className="flex items-center gap-2 text-sm text-blue-100 hover:text-white"
          >
            <ArrowLeft size={17} /> Back to website
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-900 text-white">
            <Headphones size={30} />
          </div>

          <p className="mb-2 text-sm font-bold uppercase tracking-[3px] text-blue-700">
            Customer Support
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            How can we help you?
          </h1>

          <p className="mt-3 text-slate-500">
            Chat directly with the LIAM WATCHES support team.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="flex items-center gap-3 bg-[#071b35] px-6 py-5 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600">
              <MessageCircle size={22} />
            </div>

            <div>
              <h2 className="font-bold">LIAM WATCHES Support</h2>
              <p className="text-xs text-blue-200">
                Customer care conversation
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2 text-xs text-green-300">
              <ShieldCheck size={16} />
              Private chat
            </div>
          </div>

          {!conversation ? (
            <form onSubmit={startConversation} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Your full name
                </label>
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  How can we help?
                </label>
                <textarea
                  required
                  minLength={1}
                  maxLength={3000}
                  rows={5}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-600"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-4 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {loading ? (
                  <LoaderCircle className="animate-spin" size={19} />
                ) : (
                  <Send size={18} />
                )}
                Start conversation
              </button>
            </form>
          ) : (
            <div>
              <div className="border-b bg-blue-50 px-5 py-3 text-sm text-blue-900">
                <div className="flex items-center gap-2 font-semibold">
                  <LockKeyhole size={16} />
                  Reference: {conversation.reference}
                </div>
                <p className="mt-1 text-xs text-blue-700">
                  Keep this browser session private to protect your conversation.
                </p>
              </div>

              <div className="h-[430px] space-y-4 overflow-y-auto bg-slate-50 p-5">
                {messages.map((item, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      item.sender === 'customer'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        item.sender === 'customer'
                          ? 'rounded-br-sm bg-blue-700 text-white'
                          : 'rounded-bl-sm border bg-white text-slate-800'
                      }`}
                    >
                      <p className="mb-1 text-xs font-bold opacity-70">
                        {item.sender === 'customer'
                          ? 'You'
                          : 'LIAM WATCHES Support'}
                      </p>
                      <p className="whitespace-pre-wrap text-sm">
                        {item.message}
                      </p>
                    </div>
                  </div>
                ))}

                <div ref={bottomRef} />
              </div>

              <form onSubmit={sendMessage} className="border-t p-4">
                {error && (
                  <p className="mb-3 text-sm text-red-600">{error}</p>
                )}

                <div className="flex gap-3">
                  <input
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    maxLength={3000}
                    placeholder="Type your message..."
                    className="min-w-0 flex-1 rounded-xl border px-4 py-3 outline-none focus:border-blue-600"
                  />

                  <button
                    disabled={sending || !reply.trim()}
                    className="flex items-center justify-center rounded-xl bg-blue-700 px-5 text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {sending ? (
                      <LoaderCircle className="animate-spin" size={20} />
                    ) : (
                      <Send size={20} />
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          LIAM WATCHES · Customer Care
        </p>
      </main>
    </div>
  )
}
