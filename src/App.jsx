import Booking from './pages/Booking'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import CustomerCare from './pages/CustomerCare'

import {
  ArrowRight,
  Menu,
  X,
  Clock3,
  ShieldCheck,
  Award,
  Wrench,
  Send,
  Mail
} from 'lucide-react'

import { useState } from 'react'

const services = [
  {
    title: 'Case Modification',
    description: 'Precision case finishing, refinishing and custom detailing.',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900'
  },
  {
    title: 'Dial Customisation',
    description: 'Distinctive dial designs and carefully selected finishes.',
    image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=900'
  },
  {
    title: 'Movement Servicing',
    description: 'Professional mechanical movement inspection and servicing.',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900'
  }
]

const brands = [
  'Rolex',
  'Tudor',
  'Audemars Piguet Royal Oak',
  'Patek Philippe',
  'Richard Mille',
  'Omega',
  'Cartier',
  'Hublot',
  'Vacheron Constantin',
  'IWC Schaffhausen',
  'Jaeger-LeCoultre',
  'Breitling',
  'Panerai',
  'Grand Seiko',
  'Zenith',
  'A. Lange & Söhne',
  'Breguet',
  'TAG Heuer',
  'Longines',
  'Chopard'
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
 if (window.location.pathname === '/booking') {
  return <Booking />
}

if (window.location.pathname === '/admin-login') {
  return <AdminLogin />
}
if (window.location.pathname === '/admin') {
  return <AdminDashboard />
}
if (window.location.pathname === '/customer-care') {
  return <CustomerCare />
}

  return (
    <main className="min-h-screen bg-white text-slate-900">

      {/* NAVIGATION */}

      <nav className="fixed top-0 z-50 w-full border-b border-white/10 bg-[#071421]/95 text-white backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <a href="#" className="text-2xl font-extrabold tracking-tight">
            LIAM <span className="text-blue-400">WATCHES</span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#home" className="hover:text-blue-400">Home</a>
            <a href="#services" className="hover:text-blue-400">Services</a>
            <a href="#brands" className="hover:text-blue-400">Brands</a>
            <a href="#portfolio" className="hover:text-blue-400">Portfolio</a>
            <a href="#contact" className="hover:text-blue-400">Contact</a>
          </div>

          <a
            href="/booking"
            className="hidden rounded-md bg-blue-600 px-5 py-3 text-sm font-bold transition hover:bg-blue-500 md:block"
          >
            BOOK A SERVICE
          </a>

          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <div className="flex flex-col gap-5 border-t border-white/10 bg-[#071421] p-6 md:hidden">
            {['Home', 'Services', 'Brands', 'Portfolio', 'Contact'].map(item => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            <a href="#booking" onClick={() => setMenuOpen(false)}>
              Book a service
            </a>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}

      <section
        id="home"
        className="relative flex min-h-[760px] items-center bg-cover bg-center pt-24 text-white"
        style={{
          backgroundImage: "linear-gradient(90deg, rgba(3,12,23,.96), rgba(3,12,23,.55)), url('https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=1800')"
        }}
      >
        <div className="mx-auto w-full max-w-7xl px-6 py-24">

          <span className="mb-7 inline-block border border-blue-400/50 px-4 py-2 text-xs font-bold tracking-[0.25em] text-blue-300">
            LUXURY WATCH MODIFICATION STUDIO
          </span>

          <h1 className="max-w-3xl font-serif text-5xl font-bold leading-tight md:text-7xl">
            Precision in Every
            <span className="block text-blue-400">Detail.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300">
            Exceptional watch craftsmanship, personalised modifications
            and precision servicing for those who appreciate fine
            timepieces.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#booking"
              className="flex items-center gap-3 rounded bg-blue-600 px-7 py-4 font-bold transition hover:bg-blue-500"
            >
              BOOK A MODIFICATION <ArrowRight size={18} />
            </a>

            <a
              href="#portfolio"
              className="rounded border border-white/40 px-7 py-4 font-semibold transition hover:bg-white hover:text-slate-900"
            >
              EXPLORE OUR WORK
            </a>
          </div>

          <div className="mt-20 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/20 pt-8">

            <div>
              <h3 className="text-3xl font-bold text-blue-400">5+</h3>
              <p className="mt-2 text-xs text-slate-300">Years of experience</p>
            </div>

            <div>
              <h3 className="text-3xl font-bold text-blue-400">20</h3>
              <p className="mt-2 text-xs text-slate-300">Watch brands</p>
            </div>

            <div>
              <h3 className="text-3xl font-bold text-blue-400">50+</h3>
              <p className="mt-2 text-xs text-slate-300">Portfolio photos planned</p>
            </div>

          </div>
        </div>
      </section>

      {/* INTRODUCTION */}

      <section className="bg-white px-6 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">

          <div>
            <span className="font-bold tracking-widest text-blue-600">
              ABOUT LIAM WATCHES
            </span>

            <h2 className="mt-5 font-serif text-4xl font-bold leading-tight md:text-5xl">
              A Different Standard of Watch Craftsmanship.
            </h2>

            <p className="mt-7 leading-8 text-slate-600">
              Liam Watches is a luxury watch modification studio focused
              on precision, personalisation and attention to detail.
              Our services are designed around the individual character
              of each timepiece.
            </p>

            <a href="#services" className="mt-9 inline-flex items-center gap-3 font-bold text-blue-700">
              DISCOVER OUR SERVICES <ArrowRight size={18} />
            </a>
          </div>

          <img
            src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=1000"
            alt="Luxury watch"
            className="h-[450px] w-full rounded-sm object-cover"
          />

        </div>
      </section>

      {/* SERVICES */}

      <section id="services" className="bg-slate-50 px-6 py-24">

        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <span className="font-bold tracking-widest text-blue-600">
              WHAT WE DO
            </span>

            <h2 className="mt-4 font-serif text-4xl font-bold">
              Our Modification Services
            </h2>

            <p className="mt-5 text-slate-500">
              Precision work with attention to every detail.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">

            {services.map(service => (
              <article key={service.title} className="group overflow-hidden bg-white shadow-sm transition hover:-translate-y-2 hover:shadow-xl">

                <img
                  src={service.image}
                  alt={service.title}
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <div className="p-7">
                  <h3 className="text-xl font-bold">{service.title}</h3>
                  <p className="mt-4 leading-7 text-slate-500">
                    {service.description}
                  </p>
                </div>

              </article>
            ))}

          </div>
        </div>
      </section>

      {/* WATCH BRANDS */}

      <section id="brands" className="bg-[#071421] px-6 py-24 text-white">

        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <span className="font-bold tracking-widest text-blue-400">
              SELECT YOUR TIMEPIECE
            </span>

            <h2 className="mt-4 font-serif text-4xl font-bold">
              Watch Brands We Work With
            </h2>

            <p className="mt-5 text-slate-400">
              Explore modification services for leading watch brands.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">

            {brands.map((brand, index) => (
              <a
                key={brand}
                href="#booking"
                className="group border border-slate-700 bg-slate-900 p-6 transition hover:border-blue-500 hover:bg-blue-950"
              >
                <span className="text-xs text-blue-400">
                  BRAND {String(index + 1).padStart(2, '0')}
                </span>

                <h3 className="mt-4 min-h-12 font-semibold">
                  {brand}
                </h3>

                <span className="mt-5 inline-flex items-center gap-2 text-xs text-slate-400 group-hover:text-white">
                  BOOK MODIFICATION <ArrowRight size={14} />
                </span>
              </a>
            ))}

          </div>
        </div>
      </section>

{/* PORTFOLIO */}

<section id="portfolio" className="bg-slate-100 px-6 py-24">

  <div className="mx-auto max-w-7xl">

    <div className="text-center">
      <span className="font-bold tracking-widest text-blue-600">
        OUR PORTFOLIO
      </span>

      <h2 className="mt-4 font-serif text-4xl font-bold">
        The Art of Watch Modification
      </h2>

      <p className="mx-auto mt-5 max-w-xl leading-8 text-slate-500">
        Explore luxury timepieces, detailing inspiration and
        examples of watchmaking craftsmanship.
      </p>
    </div>

    <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

      {[
        {
          name: 'Luxury Chronograph',
          brand: 'Rolex',
          image: 'photo-1523170335258-f5ed11844a49'
        },
        {
          name: 'Blue Dial Edition',
          brand: 'AP Royal Oak',
          image: 'photo-1547996160-81dfa63595aa'
        },
        {
          name: 'Classic Timepiece',
          brand: 'Tudor',
          image: 'photo-1524592094714-0f0654e20314'
        },
        {
          name: 'Luxury Steel Finish',
          brand: 'Patek Philippe',
          image: 'photo-1524805444758-089113d48a6d'
        },
        {
          name: 'Mechanical Detail',
          brand: 'Omega',
          image: 'photo-1508685096489-7aacd43bd3b1'
        },
        {
          name: 'Premium Watch Design',
          brand: 'Hublot',
          image: 'photo-1533139502658-0198f920d8e8'
        }
      ].map((watch, index) => (

        <article
          key={watch.name}
          className="group overflow-hidden bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
        >

          <div className="relative overflow-hidden">
            <img
              src={`https://images.unsplash.com/${watch.image}?auto=format&fit=crop&w=900&q=85`}
              alt={`${watch.brand} watch photography`}
              loading="lazy"
              className="h-80 w-full object-cover transition duration-700 group-hover:scale-110"
            />

            <span className="absolute left-4 top-4 bg-blue-600 px-3 py-2 text-xs font-bold text-white">
              WATCH INSPIRATION
            </span>
          </div>

          <div className="p-6">

            <span className="text-xs font-bold tracking-widest text-blue-600">
              {watch.brand}
            </span>

            <h3 className="mt-2 text-xl font-bold">
              {watch.name}
            </h3>

            <p className="mt-3 text-sm text-slate-500">
              Luxury watch design and modification inspiration.
            </p>

          </div>

        </article>

      ))}

    </div>

  </div>

</section>


      {/* BOOKING */}

      <section id="booking" className="bg-white px-6 py-24">

        <div className="mx-auto max-w-4xl text-center">

          <span className="font-bold tracking-widest text-blue-600">
            START YOUR PROJECT
          </span>

          <h2 className="mt-4 font-serif text-4xl font-bold">
            Your Timepiece, Your Vision.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-8 text-slate-500">
            Every modification begins with understanding your vision.
            Request a personalised consultation and quotation.
          </p>

          <a
            href="mailto:liamwatches8@gmail.com?subject=Watch%20Modification%20Enquiry"
            className="mt-10 inline-flex items-center gap-3 rounded bg-blue-600 px-9 py-4 font-bold text-white transition hover:bg-blue-700"
          >
            REQUEST A CONSULTATION <ArrowRight size={18} />
          </a>

        </div>
      </section>

      {/* CONTACT */}

      <footer id="contact" className="bg-[#071421] px-6 py-16 text-white">

        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-3">

          <div>
            <h2 className="text-2xl font-extrabold">
              LIAM <span className="text-blue-400">WATCHES</span>
            </h2>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
              Luxury watch modification, craftsmanship and
              personalised timepiece services.
            </p>
          </div>

          <div>
            <h3 className="font-bold">CONTACT US</h3>

            <a href="mailto:liamwatches8@gmail.com" className="mt-5 flex items-center gap-3 text-sm text-slate-400 hover:text-blue-400">
              <Mail size={18} /> liamwatches8@gmail.com
            </a>

            <a href="https://t.me/liamwatches1" target="_blank" rel="noreferrer" className="mt-5 flex items-center gap-3 text-sm text-slate-400 hover:text-blue-400">
              <Send size={18} /> @liamwatches1
            </a>
          </div>

          <div>
            <h3 className="font-bold">QUICK LINKS</h3>

            <div className="mt-5 flex flex-col gap-4 text-sm text-slate-400">
              <a href="#services">Our Services</a>
              <a href="#brands">Watch Brands</a>
              <a href="#portfolio">Portfolio</a>
              <a href="#booking">Book a Modification</a>
            </div>
          </div>

        </div>

        <div className="mx-auto mt-14 max-w-7xl border-t border-slate-800 pt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} LIAM WATCHES. All Rights Reserved.
        </div>

      </footer>

    </main>
  )
}

export default App
