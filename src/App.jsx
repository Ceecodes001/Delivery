import { useEffect, useState } from 'react'
import './App.css'

import cargoWorker from './assets/images/gettyimages-1164676053-612x612.jpg'
import shippingContainers from './assets/images/gettyimages-1402892346-612x612.jpg'
import warehouse from './assets/images/gettyimages-950956516-612x612.jpg'
import truck from './assets/images/gettyimages-1193079766-612x612.jpg'
import logistics from './assets/images/gettyimages-1338616179-612x612.jpg'

const slides = [
  { image: cargoWorker, eyebrow: 'GLOBAL DELIVERY', title: 'We deliver beyond limits.', copy: 'Fast, secure and dependable shipping solutions built around your schedule.' },
  { image: shippingContainers, eyebrow: 'FREIGHT FORWARDING', title: 'Every shipment, handled.', copy: 'Seamless freight movement across borders, oceans and continents.' },
  { image: warehouse, eyebrow: 'WAREHOUSE SOLUTIONS', title: 'Smarter logistics, from end to end.', copy: 'Connected storage and fulfilment that keeps your business moving.' },
]

function ArrowIcon({ direction = 'right' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={direction === 'left' ? 'arrow arrow-left' : 'arrow'}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function Logo() {
  return (
    <a className="brand" href="#top" aria-label="FastLink Express home">
      <span className="brand-mark"><span /></span>
      <span className="brand-name">FASTLINK<span>EXPRESS</span></span>
    </a>
  )
}

function App() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [])

  const changeSlide = (direction) => {
    setActiveSlide((current) => (current + direction + slides.length) % slides.length)
  }

  return (
    <main id="top">
      <header className="header">
        <div className="header-inner">
          <Logo />
          <button className="menu-button" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
          <nav className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
            <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
            <a href="#company" onClick={() => setMenuOpen(false)}>Company</a>
            <a href="#tracking" onClick={() => setMenuOpen(false)}>Track shipment</a>
            <a href="#contact" className="nav-cta" onClick={() => setMenuOpen(false)}>Get a quote <ArrowIcon /></a>
          </nav>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-copy-inner">
            <p className="eyebrow"><span /> {slides[activeSlide].eyebrow}</p>
            <h1 key={activeSlide}>{slides[activeSlide].title}</h1>
            <p className="hero-description">{slides[activeSlide].copy}</p>
            <div className="hero-actions">
              <a className="primary-button" href="#tracking">Track a shipment <ArrowIcon /></a>
              <a className="text-button" href="#services">Explore services <span>↗</span></a>
            </div>
          </div>

          <div className="slide-controls" aria-label="Hero image carousel controls">
            <button type="button" aria-label="Previous slide" onClick={() => changeSlide(-1)}><ArrowIcon direction="left" /></button>
            <div className="slide-count"><strong>0{activeSlide + 1}</strong><span>/ 0{slides.length}</span></div>
            <button type="button" aria-label="Next slide" onClick={() => changeSlide(1)}><ArrowIcon /></button>
          </div>
        </div>

        <div className="hero-visual">
          {slides.map((slide, index) => (
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.title}
              className={index === activeSlide ? 'slide active' : 'slide'}
            />
          ))}
          <div className="image-shade" />
          <div className="route-card">
            <span className="route-dot start" />
            <span className="route-line" />
            <span className="route-dot end" />
            <div><small>From</small><strong>London</strong></div>
            <div><small>To</small><strong>Worldwide</strong></div>
          </div>
        </div>
      </section>

      <section className="tracking-bar" id="tracking">
        <div className="tracking-label">
          <span className="tracking-icon">⌖</span>
          <div><small>SHIPMENT STATUS</small><strong>Track your delivery</strong></div>
        </div>
        <form onSubmit={(event) => event.preventDefault()}>
          <label className="sr-only" htmlFor="tracking-number">Tracking number</label>
          <input id="tracking-number" type="text" placeholder="Enter tracking number" />
          <button type="submit" aria-label="Track shipment"><ArrowIcon /></button>
        </form>
      </section>

      <section className="services" id="services">
        <div className="section-heading">
          <p className="eyebrow dark"><span /> WHAT WE DO</p>
          <h2>Logistics made <em>simple.</em></h2>
        </div>
        <div className="service-grid">
          <article>
            <div className="service-number">01</div>
            <img src={truck} alt="Road freight truck" />
            <div className="service-content"><h3>Road freight</h3><p>Reliable transport for regional and cross-border shipments.</p><a href="#contact">Learn more <ArrowIcon /></a></div>
          </article>
          <article>
            <div className="service-number">02</div>
            <img src={shippingContainers} alt="Freight containers" />
            <div className="service-content"><h3>Ocean freight</h3><p>Flexible global sea freight solutions at every scale.</p><a href="#contact">Learn more <ArrowIcon /></a></div>
          </article>
          <article>
            <div className="service-number">03</div>
            <img src={logistics} alt="Warehouse logistics" />
            <div className="service-content"><h3>Air express</h3><p>Time-critical delivery when every hour makes a difference.</p><a href="#contact">Learn more <ArrowIcon /></a></div>
          </article>
        </div>
      </section>

      <section className="stats" id="company">
        <div><strong>120+</strong><span>Countries served</span></div>
        <div><strong>98%</strong><span>On-time delivery</span></div>
        <div><strong>24/7</strong><span>Customer support</span></div>
        <div><strong>15k</strong><span>Shipments monthly</span></div>
      </section>

      <footer id="contact">
        <Logo />
        <p>Moving your world forward.</p>
        <a className="footer-contact" href="mailto:Fastlinkdeliveryy@outlook.com">Fastlinkdeliveryy@outlook.com</a>
      </footer>
    </main>
  )
}

export default App
