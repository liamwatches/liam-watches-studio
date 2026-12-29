
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Watch,
  CalendarDays,
  Upload,
  CheckCircle,
  RefreshCw,
  X
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const brands = [
  { name: 'Rolex', price: 700 },
  { name: 'Tudor', price: 700 },
  { name: 'Audemars Piguet Royal Oak', price: 1500 },
  { name: 'Patek Philippe', price: 1500 },
  { name: 'Richard Mille', price: 2500 },
  { name: 'Omega', price: 700 },
  { name: 'Cartier', price: 900 },
  { name: 'Hublot', price: 900 },
  { name: 'Vacheron Constantin', price: 1500 },
  { name: 'IWC Schaffhausen', price: 900 },
  { name: 'Jaeger-LeCoultre', price: 1000 },
  { name: 'Breitling', price: 800 },
  { name: 'Panerai', price: 900 },
  { name: 'Grand Seiko', price: 900 },
  { name: 'Zenith', price: 900 },
  { name: 'A. Lange & Söhne', price: 1500 },
  { name: 'Breguet', price: 1500 },
  { name: 'TAG Heuer', price: 700 },
  { name: 'Longines', price: 700 },
  { name: 'Chopard', price: 1000 }
]

const countries = [
  { code: 'US', name: 'United States', currency: 'USD' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP' },
  { code: 'SG', name: 'Singapore', currency: 'SGD' },
  { code: 'CA', name: 'Canada', currency: 'CAD' },
  { code: 'AU', name: 'Australia', currency: 'AUD' },
  { code: 'DE', name: 'Germany', currency: 'EUR' },
  { code: 'FR', name: 'France', currency: 'EUR' }
]

const RATE_API = 'https://open.er-api.com/v6/latest/USD'
const CACHE_KEY = 'liam_watch_currency_rates'
const CACHE_DURATION = 24 * 60 * 60 * 1000

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_FILES = 5
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const BUCKET_NAME = 'booking-references'

function formatCurrency(amount, currency) {
  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(amount)
  } catch {
    return `${currency} ${amount.toLocaleString()}`
  }
}

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function Booking() {
  const [selectedBrand, setSelectedBrand] = useState('')
  const [country, setCountry] = useState('US')
  const [model, setModel] = useState('')
  const [service, setService] = useState('Complete modification')
  const [description, setDescription] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [files, setFiles] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState('')
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')

  const [rates, setRates] = useState({ USD: 1 })
  const [rateDate, setRateDate] = useState('')
  const [ratesLoading, setRatesLoading] = useState(true)
  const [ratesError, setRatesError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadRates() {
      setRatesLoading(true)
      setRatesError(false)

      let cachedRates = null

      try {
        const saved = localStorage.getItem(CACHE_KEY)

        if (saved) {
          const parsed = JSON.parse(saved)
          cachedRates = parsed

          if (active && parsed.rates) {
            setRates(parsed.rates)
            setRateDate(parsed.updatedAt || '')
          }

          if (
            parsed.savedAt &&
            Date.now() - parsed.savedAt < CACHE_DURATION
          ) {
            if (active) setRatesLoading(false)
            return
          }
        }
      } catch (cacheError) {
        console.warn('Could not read saved exchange rates:', cacheError)
      }

      try {
        const response = await fetch(RATE_API)

        if (!response.ok) {
          throw new Error('Exchange-rate request failed.')
        }

        const data = await response.json()

        if (data.result !== 'success' || !data.rates) {
          throw new Error('Exchange-rate data is unavailable.')
        }

        const newRates = {
          USD: 1,
          NGN: data.rates.NGN,
          GBP: data.rates.GBP,
          SGD: data.rates.SGD,
          CAD: data.rates.CAD,
          AUD: data.rates.AUD,
          EUR: data.rates.EUR
        }

        if (active) {
          setRates(newRates)
          setRateDate(data.time_last_update_utc || '')
          setRatesError(false)
        }

        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
              rates: newRates,
              updatedAt: data.time_last_update_utc,
              savedAt: Date.now()
            })
          )
        } catch (storageError) {
          console.warn('Could not save exchange rates:', storageError)
        }
      } catch (rateError) {
        console.error('Currency conversion error:', rateError)

        if (active) {
          setRatesError(true)

          if (!cachedRates?.rates) {
            setRates({ USD: 1 })
          }
        }
      } finally {
        if (active) setRatesLoading(false)
      }
    }

    loadRates()

    return () => {
      active = false
    }
  }, [])

  const selectedBrandData = brands.find(
    brand => brand.name === selectedBrand
  )

  const basePrice = selectedBrandData?.price || 0

  const selectedCountry = countries.find(
    item => item.code === country
  )

  const selectedCurrency = selectedCountry?.currency || 'USD'
  const exchangeRate = rates[selectedCurrency]

  const convertedPrice =
    basePrice && exchangeRate
      ? basePrice * exchangeRate
      : null

  function handleFileChange(e) {
    setError('')

    const selectedFiles = Array.from(e.target.files || [])

    if (selectedFiles.length > MAX_FILES) {
      setError(`You can select a maximum of ${MAX_FILES} images.`)
      e.target.value = ''
      setFiles([])
      return
    }

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPEG, PNG and WebP images are allowed.')
        e.target.value = ''
        setFiles([])
        return
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`"${file.name}" is larger than 5 MB.`)
        e.target.value = ''
        setFiles([])
        return
      }
    }

    setFiles(selectedFiles)
  }

  function removeFile(index) {
    setFiles(current => current.filter((_, i) => i !== index))
  }

  async function uploadReferenceImages(bookingReference) {
    const uploadedPaths = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      setUploadProgress(
        `Uploading image ${i + 1} of ${files.length}...`
      )

      const safeName = file.name
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .slice(-100)

      const filePath =
        `${bookingReference}/${Date.now()}-${i}-${safeName}`

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false
        })

      if (uploadError) {
        throw uploadError
      }

      uploadedPaths.push(filePath)
    }

    return uploadedPaths
  }

  async function submitBooking(e) {
    e.preventDefault()
    setError('')

    if (!selectedBrandData) {
      setError('Please select your watch brand.')
      return
    }

    if (!date) {
      setError('Please select your preferred appointment date.')
      return
    }

    if (new Date(`${date}T00:00:00`) < new Date(`${getToday()}T00:00:00`)) {
      setError('Please select a future appointment date.')
      return
    }

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete all your contact details.')
      return
    }

    if (description.trim().length < 5) {
      setError('Please provide more information about your project.')
      return
    }

    setSubmitting(true)

    const bookingReference = `LW-${Date.now()}`

    try {
      let uploadedPaths = []

      if (files.length > 0) {
        uploadedPaths = await uploadReferenceImages(bookingReference)
      }

      setUploadProgress('Submitting your booking...')

      const booking = {
        reference: bookingReference,
        customer_name: name.trim(),
        customer_email: email.trim(),
        customer_phone: phone.trim(),
        country,
        currency: selectedCurrency,
        watch_brand: selectedBrand,
        watch_model: model.trim(),
        service_type: service,
        description: description.trim(),
        appointment_date: date,
        base_price_usd: basePrice,
        reference_images: uploadedPaths,
        status: 'Pending'
      }

      const { error: bookingError } = await supabase
        .from('bookings')
        .insert([booking])

      if (bookingError) {
        throw bookingError
      }

      setReference(bookingReference)
    } catch (err) {
      console.error('Booking submission failed:', err)

      setError(
        'We could not complete your booking. Please check your connection and try again. If you selected images, some may already have uploaded; contact support if you need help.'
      )
    } finally {
      setSubmitting(false)
      setUploadProgress('')
    }
  }

  if (reference) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 py-16">
        <div className="w-full max-w-xl rounded-2xl bg-white p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle size={34} />
          </div>

          <p className="mb-3 text-sm font-bold tracking-[0.25em] text-blue-600">
            LIAM WATCHES
          </p>

          <h1 className="mb-4 font-serif text-3xl text-slate-900">
            Booking request received
          </h1>

          <p className="mb-6 leading-7 text-slate-600">
            Thank you for choosing Liam Watches. Your request has been
            submitted and is awaiting review.
          </p>

          <div className="mb-8 rounded-xl bg-slate-100 p-5">
            <p className="mb-2 text-xs font-bold tracking-widest text-slate-500">
              YOUR BOOKING REFERENCE
            </p>

            <p className="text-xl font-bold text-slate-900">
              {reference}
            </p>
          </div>

          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-7 py-4 font-bold text-white transition hover:bg-blue-800"
          >
            Return to homepage <ArrowRight size={18} />
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">

        <a
          href="/"
          className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-blue-300"
        >
          <ArrowLeft size={18} /> Back to homepage
        </a>

        <div className="mb-10">
          <p className="mb-3 text-sm font-bold tracking-[0.3em] text-blue-400">
            LIAM WATCHES STUDIO
          </p>

          <h1 className="mb-4 font-serif text-4xl text-white sm:text-5xl">
            Book a modification
          </h1>

          <p className="max-w-2xl leading-7 text-slate-400">
            Tell us about your timepiece and the work you would like
            performed. Our team will review your request and contact you.
          </p>
        </div>

        <form
          onSubmit={submitBooking}
          className="rounded-2xl bg-white p-6 shadow-2xl sm:p-10"
        >

          {/* WATCH INFORMATION */}
          <div className="mb-10">
            <div className="mb-6 flex items-center gap-3">
              <Watch className="text-blue-700" />

              <h2 className="text-xl font-bold text-slate-900">
                Watch information
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Watch brand *
                </label>

                <select
                  required
                  value={selectedBrand}
                  onChange={e => setSelectedBrand(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-4 outline-none focus:border-blue-600"
                >
                  <option value="">Select watch brand</option>

                  {brands.map(brand => (
                    <option key={brand.name} value={brand.name}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Watch model *
                </label>

                <input
                  required
                  value={model}
                  onChange={e => setModel(e.target.value)}
                  placeholder="Enter your watch model"
                  className="w-full rounded-lg border border-slate-300 px-4 py-4 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Modification service *
                </label>

                <select
                  value={service}
                  onChange={e => setService(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-4 outline-none focus:border-blue-600"
                >
                  <option>Complete modification</option>
                  <option>Dial modification</option>
                  <option>Case modification</option>
                  <option>Bracelet modification</option>
                  <option>Movement service</option>
                  <option>Custom project</option>
                  <option>Other consultation</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Starting price
                </label>

                <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4 font-bold text-slate-900">
                  {!selectedBrandData && (
                    'Select a brand to view starting price'
                  )}

                  {selectedBrandData && ratesLoading && (
                    <span className="flex items-center gap-2 text-sm text-slate-500">
                      <RefreshCw size={16} className="animate-spin" />
                      Loading exchange rates...
                    </span>
                  )}

                  {selectedBrandData && !ratesLoading && convertedPrice !== null && (
                    <div>
                      <p className="text-xl text-blue-800">
                        {formatCurrency(convertedPrice, selectedCurrency)}
                      </p>

                      {selectedCurrency !== 'USD' && (
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          Approximately {formatCurrency(basePrice, 'USD')}
                        </p>
                      )}
                    </div>
                  )}

                  {selectedBrandData && !ratesLoading && convertedPrice === null && (
                    <div>
                      <p className="text-xl">
                        {formatCurrency(basePrice, 'USD')}
                      </p>

                      <p className="mt-1 text-xs font-medium text-amber-700">
                        Local conversion is temporarily unavailable.
                      </p>
                    </div>
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Starting prices are estimates. Final pricing is confirmed after assessment.
                </p>

                {selectedBrandData && ratesError && (
                  <p className="mt-2 text-xs text-amber-700">
                    Exchange-rate service unavailable. Previously saved rates may be displayed.
                  </p>
                )}

                {selectedBrandData && rateDate && convertedPrice !== null && (
                  <p className="mt-2 text-xs text-slate-400">
                    Rate data: {rateDate}
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* PROJECT DETAILS */}
          <div className="mb-10">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Project details
            </h2>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Describe the modifications you want *
            </label>

            <textarea
              required
              minLength={5}
              rows={5}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe your desired watch modifications..."
              className="w-full resize-y rounded-lg border border-slate-300 px-4 py-4 outline-none focus:border-blue-600"
            />

            {/* REFERENCE IMAGE UPLOAD */}
            <div className="mt-6">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Upload size={18} /> Reference images (optional)
              </label>

              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                disabled={submitting}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />

              <p className="mt-2 text-xs text-slate-500">
                JPEG, PNG or WebP. Maximum 5 images, 5 MB each.
              </p>

              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-700">
                          {file.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        disabled={submitting}
                        aria-label={`Remove ${file.name}`}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CUSTOMER DETAILS */}
          <div className="mb-10">
            <div className="mb-6 flex items-center gap-3">
              <CalendarDays className="text-blue-700" />

              <h2 className="text-xl font-bold text-slate-900">
                Your details
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full name *
                </label>

                <input
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-4 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address *
                </label>

                <input
                  required
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 px-4 py-4 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone number *
                </label>

                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Include your country code"
                  className="w-full rounded-lg border border-slate-300 px-4 py-4 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Country *
                </label>

                <select
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-4 outline-none focus:border-blue-600"
                >
                  {countries.map(item => (
                    <option key={item.code} value={item.code}>
                      {item.name} ({item.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Preferred appointment date *
                </label>

                <input
                  required
                  type="date"
                  min={getToday()}
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-4 outline-none focus:border-blue-600"
                />
              </div>

            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {uploadProgress && (
            <div className="mb-6 rounded-lg bg-blue-50 p-4 text-sm font-semibold text-blue-800">
              {uploadProgress}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-3 rounded-lg bg-blue-700 px-8 py-5 font-bold tracking-wide text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'PROCESSING YOUR REQUEST...' : 'SUBMIT BOOKING REQUEST'}

            {!submitting && <ArrowRight size={20} />}
          </button>

          <p className="mt-4 text-center text-xs text-slate-500">
            Currency estimates use daily exchange-rate data from{' '}
            <a
              href="https://www.exchangerate-api.com/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-blue-700 underline"
            >
              ExchangeRate-API
            </a>.
            Submitting this form sends a booking request. It does not confirm
            an appointment or final price.
          </p>

        </form>
      </div>
    </main>
  )
}

export default Booking
