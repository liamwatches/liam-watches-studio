
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  Clock,
  CheckCircle,
  LogOut,
  RefreshCw,
  Eye,
  MessageCircle,
  Send,
  X,
  Inbox,
  User,
  Image as ImageIcon,
  LoaderCircle,
  ExternalLink,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

function AdminDashboard() {
  const [bookings, setBookings] = useState([])
  const [conversations, setConversations] = useState([])
  const [supportMessages, setSupportMessages] = useState([])

  const [loading, setLoading] = useState(true)
  const [supportLoading, setSupportLoading] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [error, setError] = useState('')

  const [selectedBooking, setSelectedBooking] = useState(null)
  const [selectedConversation, setSelectedConversation] = useState(null)

  const [bookingImages, setBookingImages] = useState([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [imagesError, setImagesError] = useState('')

  const [updating, setUpdating] = useState(false)
  const [reply, setReply] = useState('')
  const [sendingReply, setSendingReply] = useState(false)

  const [activeTab, setActiveTab] = useState('bookings')

  async function verifyAdmin() {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      window.location.href = '/admin-login'
      return null
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminError) throw adminError

    if (!admin) {
      await supabase.auth.signOut()
      window.location.href = '/admin-login'
      return null
    }

    setAdminEmail(user.email || '')
    return user
  }

  async function loadBookings() {
    const { data, error: bookingError } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })

    if (bookingError) throw bookingError

    setBookings(data || [])
  }

  async function loadConversations() {
    setSupportLoading(true)

    const { data, error: supportError } = await supabase
      .from('support_conversations')
      .select('id, reference, customer_name, customer_email, status, created_at, updated_at')
      .order('updated_at', { ascending: false })

    if (supportError) {
      console.error('Support inbox error:', supportError)
      setError('Unable to load customer support conversations.')
    } else {
      setConversations(data || [])
    }

    setSupportLoading(false)
  }

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const user = await verifyAdmin()

      if (!user) return

      await Promise.all([
        loadBookings(),
        loadConversations(),
      ])
    } catch (err) {
      console.error('Dashboard loading error:', err)
      setError('Unable to load dashboard information. Please refresh.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  // Generate temporary secure links for private booking images.
  useEffect(() => {
    let cancelled = false

    async function loadBookingImages() {
      if (!selectedBooking) {
        setBookingImages([])
        setImagesError('')
        setImagesLoading(false)
        return
      }

      const paths = Array.isArray(selectedBooking.reference_images)
        ? selectedBooking.reference_images
        : []

      setBookingImages([])
      setImagesError('')

      if (paths.length === 0) {
        setImagesLoading(false)
        return
      }

      setImagesLoading(true)

      try {
        const results = await Promise.all(
          paths.map(async (path) => {
            const { data, error: imageError } = await supabase.storage
              .from('booking-references')
              .createSignedUrl(path, 60 * 60)

            if (imageError) {
              console.error('Image URL error:', imageError)
              return {
                path,
                url: null,
                error: imageError.message,
              }
            }

            return {
              path,
              url: data?.signedUrl || null,
              error: null,
            }
          })
        )

        if (!cancelled) {
          setBookingImages(results)

          if (results.every(item => !item.url)) {
            setImagesError(
              'The reference images could not be displayed. Please check Storage permissions.'
            )
          }
        }
      } catch (err) {
        console.error('Booking image loading error:', err)

        if (!cancelled) {
          setImagesError('Unable to load the booking reference images.')
        }
      } finally {
        if (!cancelled) {
          setImagesLoading(false)
        }
      }
    }

    loadBookingImages()

    return () => {
      cancelled = true
    }
  }, [selectedBooking])

  async function openConversation(conversation) {
    setSelectedConversation(conversation)
    setSupportMessages([])
    setError('')

    const { data, error: messageError } = await supabase
      .from('support_messages')
      .select('id, sender, message, created_at')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true })

    if (messageError) {
      console.error('Message loading error:', messageError)
      setError('Unable to load this conversation.')
      return
    }

    setSupportMessages(data || [])
  }

  useEffect(() => {
    if (!selectedConversation) return

    const timer = setInterval(async () => {
      const { data, error: messageError } = await supabase
        .from('support_messages')
        .select('id, sender, message, created_at')
        .eq('conversation_id', selectedConversation.id)
        .order('created_at', { ascending: true })

      if (!messageError) {
        setSupportMessages(data || [])
      }

      await loadConversations()
    }, 5000)

    return () => clearInterval(timer)
  }, [selectedConversation])

  async function sendAdminReply(e) {
    e.preventDefault()

    if (!reply.trim() || !selectedConversation) return

    setSendingReply(true)
    setError('')

    try {
      const { error: insertError } = await supabase
        .from('support_messages')
        .insert({
          conversation_id: selectedConversation.id,
          sender: 'admin',
          message: reply.trim(),
        })

      if (insertError) throw insertError

      await supabase
        .from('support_conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', selectedConversation.id)

      setReply('')

      const { data, error: fetchError } = await supabase
        .from('support_messages')
        .select('id, sender, message, created_at')
        .eq('conversation_id', selectedConversation.id)
        .order('created_at', { ascending: true })

      if (fetchError) throw fetchError

      setSupportMessages(data || [])
      await loadConversations()
    } catch (err) {
      console.error('Reply error:', err)
      setError('Your reply could not be sent. Please try again.')
    } finally {
      setSendingReply(false)
    }
  }

  async function closeConversation() {
    if (!selectedConversation) return

    const confirmed = window.confirm(
      'Are you sure you want to close this conversation?'
    )

    if (!confirmed) return

    setUpdating(true)
    setError('')

    const { error: updateError } = await supabase
      .from('support_conversations')
      .update({ status: 'Closed' })
      .eq('id', selectedConversation.id)

    if (updateError) {
      console.error('Conversation update error:', updateError)
      setError('Could not close this conversation.')
    } else {
      setSelectedConversation({
        ...selectedConversation,
        status: 'Closed',
      })

      await loadConversations()
    }

    setUpdating(false)
  }

  async function updateStatus(id, status) {
    setUpdating(true)
    setError('')

    try {
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)

      if (updateError) throw updateError

      await loadBookings()

      setSelectedBooking(current =>
        current?.id === id ? { ...current, status } : current
      )
    } catch (err) {
      console.error('Status update error:', err)
      setError('Could not update booking status. Please try again.')
    } finally {
      setUpdating(false)
    }
  }

  async function logout() {
    const { error: logoutError } = await supabase.auth.signOut()

    if (logoutError) {
      setError('Unable to sign out. Please try again.')
      return
    }

    window.location.href = '/admin-login'
  }

  const pending = bookings.filter(
    item => item.status === 'Pending'
  ).length

  const completed = bookings.filter(
    item => item.status === 'Completed'
  ).length

  const openConversations = conversations.filter(
    item => item.status === 'Open'
  ).length

  function statusStyle(status) {
    const styles = {
      Pending: 'bg-amber-100 text-amber-800',
      Approved: 'bg-blue-100 text-blue-800',
      'In Progress': 'bg-purple-100 text-purple-800',
      Completed: 'bg-green-100 text-green-800',
      Rejected: 'bg-red-100 text-red-800',
      Open: 'bg-green-100 text-green-800',
      Closed: 'bg-slate-200 text-slate-700',
    }

    return styles[status] || 'bg-slate-100 text-slate-700'
  }

  return (
    <main className="min-h-screen bg-slate-100">

      {/* ADMIN HEADER */}
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <div>
            <p className="text-sm font-bold tracking-[0.25em] text-blue-400">
              LIAM WATCHES
            </p>
            <h1 className="mt-1 text-xl font-bold">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-400 md:block">
              {adminEmail}
            </span>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold transition hover:bg-slate-800"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">

        {/* PAGE INTRODUCTION */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">
            Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage bookings and customer support requests.
          </p>
        </div>

        {/* STATISTICS */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Total bookings
              </span>
              <LayoutDashboard className="text-blue-700" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {bookings.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Pending bookings
              </span>
              <Clock className="text-amber-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {pending}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Completed bookings
              </span>
              <CheckCircle className="text-green-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {completed}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Open support chats
              </span>
              <MessageCircle className="text-blue-700" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {openConversations}
            </p>
          </div>

        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* DASHBOARD TABS */}
        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold ${
              activeTab === 'bookings'
                ? 'bg-blue-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CalendarDays size={18} />
            Bookings
          </button>

          <button
            onClick={() => setActiveTab('support')}
            className={`flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold ${
              activeTab === 'support'
                ? 'bg-blue-700 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-200'
            }`}
          >
            <MessageCircle size={18} />
            Customer Support
            {openConversations > 0 && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
                {openConversations}
              </span>
            )}
          </button>
        </div>

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <section className="overflow-hidden rounded-xl bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Customer bookings
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View and manage submitted requests.
                </p>
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <RefreshCw size={17} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-500">
                Loading bookings...
              </div>
            ) : bookings.length === 0 ? (
              <div className="p-12 text-center">
                <CalendarDays
                  className="mx-auto mb-4 text-slate-400"
                  size={35}
                />
                <p className="font-semibold text-slate-700">
                  No bookings yet
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  New customer requests will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Reference</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Watch</th>
                      <th className="px-6 py-4">Appointment</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {bookings.map(booking => (
                      <tr key={booking.id} className="hover:bg-slate-50">
                        <td className="px-6 py-5 font-semibold text-blue-700">
                          {booking.reference}
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-900">
                            {booking.customer_name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {booking.customer_email}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-800">
                            {booking.watch_brand}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {booking.watch_model}
                          </p>
                        </td>

                        <td className="px-6 py-5 text-slate-600">
                          {booking.appointment_date}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(booking.status)}`}>
                            {booking.status}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900"
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* CUSTOMER SUPPORT TAB */}
        {activeTab === 'support' && (
          <section className="overflow-hidden rounded-xl bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Customer Support Inbox
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Read customer messages and respond to conversations.
                </p>
              </div>

              <button
                onClick={loadConversations}
                disabled={supportLoading}
                className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                <RefreshCw size={17} />
                Refresh inbox
              </button>
            </div>

            {supportLoading ? (
              <div className="p-12 text-center text-slate-500">
                Loading conversations...
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-12 text-center">
                <Inbox
                  size={38}
                  className="mx-auto mb-4 text-slate-400"
                />
                <p className="font-semibold text-slate-700">
                  No support conversations yet
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Customer messages will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {conversations.map(conversation => (
                  <div
                    key={conversation.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                        <User size={21} />
                      </div>

                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">
                          {conversation.customer_name}
                        </p>
                        <p className="truncate text-sm text-slate-500">
                          {conversation.customer_email}
                        </p>
                        <p className="mt-1 text-xs text-blue-700">
                          {conversation.reference}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(conversation.status)}`}>
                        {conversation.status}
                      </span>

                      <button
                        onClick={() => openConversation(conversation)}
                        className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
                      >
                        <Eye size={16} />
                        Open chat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      </div>

      {/* BOOKING DETAILS MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b p-6">
              <div>
                <p className="text-xs font-bold tracking-widest text-blue-700">
                  BOOKING DETAILS
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedBooking.reference}
                </h2>
              </div>

              <button
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-slate-500">Customer name</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.customer_name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.customer_email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.customer_phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Country</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.country}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Watch brand</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.watch_brand}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Watch model</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.watch_model}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Service</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.service_type}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Starting price</p>
                  <p className="mt-1 font-semibold">
                    ${Number(selectedBooking.base_price_usd).toLocaleString('en-US')} USD
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Appointment date</p>
                  <p className="mt-1 font-semibold">
                    {selectedBooking.appointment_date}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Current status</p>
                  <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${statusStyle(selectedBooking.status)}`}>
                    {selectedBooking.status}
                  </span>
                </div>

              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Customer description
                </p>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {selectedBooking.description}
                </p>
              </div>

              {/* CUSTOMER REFERENCE IMAGES */}
              <div className="border-t border-slate-200 pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <ImageIcon size={19} className="text-blue-700" />
                  <h3 className="font-bold text-slate-900">
                    Customer reference images
                  </h3>
                </div>

                {imagesLoading ? (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-5 text-sm text-slate-500">
                    <LoaderCircle size={18} className="animate-spin" />
                    Loading customer images...
                  </div>
                ) : bookingImages.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                    <ImageIcon
                      size={28}
                      className="mx-auto mb-2 text-slate-400"
                    />
                    <p className="text-sm text-slate-500">
                      This booking has no reference images.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {bookingImages.map((image, index) => (
                      <div
                        key={image.path}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        {image.url ? (
                          <>
                            <a
                              href={image.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block"
                              title="Open full-size image"
                            >
                              <img
                                src={image.url}
                                alt={`Customer reference ${index + 1}`}
                                className="h-52 w-full object-contain bg-slate-100"
                              />
                            </a>

                            <div className="flex items-center justify-between gap-2 p-3">
                              <span className="text-xs font-semibold text-slate-600">
                                Reference image {index + 1}
                              </span>
                              <a
                                href={image.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900"
                              >
                                Open full size
                                <ExternalLink size={13} />
                              </a>
                            </div>
                          </>
                        ) : (
                          <div className="p-5 text-sm text-red-600">
                            Image {index + 1} could not be loaded.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {imagesError && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {imagesError}
                  </p>
                )}

                <p className="mt-3 text-xs text-slate-400">
                  Customer reference images are private and available only to authorised administrators through temporary secure links.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Update booking status
                </label>

                <select
                  disabled={updating}
                  value={selectedBooking.status}
                  onChange={e =>
                    updateStatus(selectedBooking.id, e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                >
                  <option>Pending</option>
                  <option>Approved</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                  <option>Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUPPORT CHAT MODAL */}
      {selectedConversation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between bg-[#071b35] p-5 text-white">
              <div>
                <p className="text-xs font-bold tracking-widest text-blue-300">
                  CUSTOMER SUPPORT
                </p>
                <h2 className="mt-1 text-lg font-bold">
                  {selectedConversation.customer_name}
                </h2>
                <p className="text-xs text-blue-200">
                  {selectedConversation.reference}
                </p>
              </div>

              <button
                onClick={() => setSelectedConversation(null)}
                className="rounded-lg p-2 hover:bg-white/10"
                aria-label="Close chat window"
              >
                <X size={22} />
              </button>
            </div>

            <div className="border-b bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {selectedConversation.customer_email}
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(selectedConversation.status)}`}>
                  {selectedConversation.status}
                </span>

                {selectedConversation.status === 'Open' && (
                  <button
                    onClick={closeConversation}
                    disabled={updating}
                    className="text-xs font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    {updating ? 'Closing...' : 'Close conversation'}
                  </button>
                )}
              </div>
            </div>

            <div className="min-h-[250px] flex-1 space-y-4 overflow-y-auto bg-slate-100 p-5">
              {supportMessages.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No messages found in this conversation.
                </p>
              ) : (
                supportMessages.map(item => (
                  <div
                    key={item.id}
                    className={`flex ${
                      item.sender === 'admin'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        item.sender === 'admin'
                          ? 'rounded-br-sm bg-blue-700 text-white'
                          : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <p className="mb-1 text-xs font-bold opacity-70">
                        {item.sender === 'admin'
                          ? 'You · Support'
                          : selectedConversation.customer_name}
                      </p>

                      <p className="whitespace-pre-wrap break-words text-sm">
                        {item.message}
                      </p>

                      <p className="mt-2 text-right text-[10px] opacity-60">
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {selectedConversation.status === 'Open' ? (
              <form
                onSubmit={sendAdminReply}
                className="flex gap-3 border-t bg-white p-4"
              >
                <input
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  maxLength={3000}
                  placeholder="Write your reply to the customer..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
                />

                <button
                  disabled={sendingReply || !reply.trim()}
                  className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  <Send size={17} />
                  <span className="hidden sm:inline">
                    {sendingReply ? 'Sending...' : 'Send'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="border-t bg-slate-50 p-4 text-center text-sm text-slate-500">
                This conversation is closed. Customers cannot send further messages.
              </div>
            )}

          </div>
        </div>
      )}

    </main>
  )
}

export default AdminDashboard
