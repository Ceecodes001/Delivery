import { useEffect, useState } from 'react'
import './App.css'
import './backend.css'
import { getShipment } from './firebaseRest'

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

const services = [
  { number: '01', title: 'Road freight', image: truck, summary: 'Reliable transport for regional and cross-border shipments.', description: 'Move freight with confidence through our flexible road network. We coordinate collection, customs documentation, live milestones and final delivery for every type of commercial cargo.', features: ['Door-to-door collection', 'Cross-border customs support', 'Flexible full and partial loads', 'Live milestone updates'] },
  { number: '02', title: 'Ocean freight', image: shippingContainers, summary: 'Flexible global sea freight solutions at every scale.', description: 'Connect your supply chain to major international ports with dependable LCL and FCL options. Our team manages sailing schedules, handling requirements and onward delivery.', features: ['FCL and LCL options', 'Port-to-port and door-to-door', 'Cargo consolidation', 'Import and export documentation'] },
  { number: '03', title: 'Air express', image: logistics, summary: 'Time-critical delivery when every hour makes a difference.', description: 'For shipments that cannot wait, our air express network provides priority uplift and carefully coordinated last-mile delivery across key global destinations.', features: ['Priority uplift', 'Time-definite delivery', 'Special cargo handling', 'Global customs assistance'] },
]

function ArrowIcon({ direction = 'right' }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={direction === 'left' ? 'arrow arrow-left' : 'arrow'}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
}

function Logo() {
  return <a className="brand" href="#top" aria-label="FastLink Express home"><span className="brand-mark"><span /></span><span className="brand-name">FASTLINK<span>EXPRESS</span></span></a>
}

export default function LandingApp() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [trackingCode, setTrackingCode] = useState('')
  const [shipment, setShipment] = useState(null)
  const [trackingError, setTrackingError] = useState('')
  const [tracking, setTracking] = useState(false)
  const [activeService, setActiveService] = useState(null)

  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 6000)
    return () => window.clearInterval(timer)
  }, [])

  const changeSlide = (direction) => setActiveSlide((current) => (current + direction + slides.length) % slides.length)

  const trackShipment = async (event) => {
    event.preventDefault()
    setTracking(true)
    setShipment(null)
    setTrackingError('')
    try {
      const result = await getShipment(trackingCode.trim())
      if (!result) setTrackingError('We could not find a shipment with that tracking code.')
      else setShipment(result)
    } catch (error) { setTrackingError(error.message) }
    setTracking(false)
  }

  useEffect(() => {
    if (!activeService) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event) => { if (event.key === 'Escape') setActiveService(null) }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [activeService])

  const location = shipment?.currentLocation

  return (
    <main id="top">
      <header className="header"><div className="header-inner">
        <Logo />
        <button className="menu-button" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /><span /></button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a><a href="#company" onClick={() => setMenuOpen(false)}>Company</a><a href="#tracking" onClick={() => setMenuOpen(false)}>Track shipment</a> 
        </nav>
      </div></header>

      <section className="hero-section">
        <div className="hero-copy"><div className="hero-copy-inner">
          <p className="eyebrow"><span /> {slides[activeSlide].eyebrow}</p>
          <h1 key={activeSlide}>{slides[activeSlide].title}</h1>
          <p className="hero-description">{slides[activeSlide].copy}</p>
          <div className="hero-actions"><a className="primary-button" href="#tracking">Track a shipment <ArrowIcon /></a><a className="text-button" href="#services">Explore services <span>↗</span></a></div>
        </div>
          <div className="slide-controls" aria-label="Hero carousel controls"><button type="button" aria-label="Previous slide" onClick={() => changeSlide(-1)}><ArrowIcon direction="left" /></button><div className="slide-count"><strong>0{activeSlide + 1}</strong><span>/ 0{slides.length}</span></div><button type="button" aria-label="Next slide" onClick={() => changeSlide(1)}><ArrowIcon /></button></div>
        </div>
        <div className="hero-visual">{slides.map((slide, index) => <img key={slide.image} src={slide.image} alt={slide.title} className={index === activeSlide ? 'slide active' : 'slide'} />)}<div className="image-shade" /><div className="route-card"><span className="route-dot start" /><span className="route-line" /><span className="route-dot end" /><div><small>Pickup</small><strong>Anywhere</strong></div><div><small>Destination</small><strong>Worldwide</strong></div></div></div>
      </section>

      <section className="tracking-bar" id="tracking"><div className="tracking-label"><span className="tracking-icon">⌖</span><div><small>SHIPMENT STATUS</small><strong>Track your delivery</strong></div></div>
        <form onSubmit={trackShipment}><label className="sr-only" htmlFor="tracking-number">Tracking number</label><input id="tracking-number" type="text" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value.toUpperCase())} placeholder="Enter tracking number" /><button type="submit" aria-label="Track shipment" disabled={tracking}><ArrowIcon /></button></form>
      </section>

      {(shipment || trackingError) && <section className="tracking-result">
        {trackingError && <div className="tracking-not-found"><strong>{trackingError}</strong></div>}
        {shipment && <>
          <div className="tracking-details">
            <div className="tracking-panel-header">
              <div><p className="tracking-kicker">LIVE SHIPMENT</p><h2>{shipment.trackingCode}</h2></div>
              <span className="tracking-status-pill">{shipment.status}</span>
            </div>

            <div className="tracking-location-card">
              <span className="location-pulse" />
              <div><small>CURRENT LOCATION</small><strong>{location?.location || 'Location pending'}</strong></div>
              <span className="live-label"><i /> LIVE</span>
            </div>

            <div className="tracking-route-card">
              <div className="tracking-stop"><span className="stop-marker start" /><div><small>FROM</small><strong>{shipment.origin}</strong></div></div>
              <div className="tracking-route-line"><span /></div>
              <div className="tracking-stop"><span className="stop-marker end" /><div><small>DELIVERING TO</small><strong>{shipment.destination}</strong></div></div>
            </div>

            {shipment.recipient && <div className="shipment-recipient"><small>CONSIGNEE</small><strong>{shipment.recipient}</strong></div>}

            <div className="tracking-history">
              <div className="history-heading"><h3>Journey history</h3><span>{(shipment.history || []).length} updates</span></div>
              {[...(shipment.history || [])].reverse().map((item, index) => (
                <div className="history-row" key={`${item.timestamp}-${index}`}>
                  <span className={index === 0 ? 'active-dot' : ''} />
                  <div><strong>{item.location}</strong><p>{item.status}{item.note ? ` · ${item.note}` : ''}</p></div>
                  <time>{item.timestamp ? new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}</time>
                </div>
              ))}
            </div>
          </div>
        </>}
      </section>}

      <section className="trust-strip"><div><span>01</span><strong>Express handling</strong></div><div><span>02</span><strong>Live shipment visibility</strong></div><div><span>03</span><strong>Worldwide coverage</strong></div></section>

      <section className="services" id="services">
        <div className="section-heading"><p className="eyebrow dark"><span /> WHAT WE DO</p><h2>Logistics made <em>simple.</em></h2></div>
        <div className="service-grid">
          {services.map((service) => (
            <button type="button" className="service-card" key={service.number} onClick={() => setActiveService(service)} aria-label={`View ${service.title} service details`}>
              <div className="service-number">{service.number}</div>
              <img src={service.image} alt={service.title} />
              <div className="service-content"><h3>{service.title}</h3><p>{service.summary}</p><span className="service-link">Explore service <ArrowIcon /></span></div>
            </button>
          ))}
        </div>
      </section>

      {activeService && (
        <div className="service-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActiveService(null)
        }}>
          <section className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
            <button className="service-modal-close" type="button" aria-label="Close service details" onClick={() => setActiveService(null)}>×</button>
            <div className="service-modal-image">
              <img src={activeService.image} alt={activeService.title} />
              <span>{activeService.number}</span>
            </div>
            <div className="service-modal-content">
              <p className="tracking-kicker">FASTLINK SERVICE</p>
              <h2 id="service-modal-title">{activeService.title}</h2>
              <p className="service-modal-description">{activeService.description}</p>
              <ul>
                {activeService.features.map((feature) => <li key={feature}><span>✓</span>{feature}</li>)}
              </ul>
              <a href="#contact" className="service-modal-cta" onClick={() => setActiveService(null)}>Request a quote <ArrowIcon /></a>
            </div>
          </section>
        </div>
      )}

      <section className="global-network" aria-label="Global logistics network">
        <div className="global-network-copy">
          <p className="eyebrow dark"><span /> BUILT WITHOUT BORDERS</p>
          <h2>One network.<br /><em>Every destination.</em></h2>
        </div>
        <div className="global-network-text">
          <p>From local collection to international delivery, FastLink brings air, ocean and road logistics together under one clear, connected experience.</p>
          <div className="network-points"><div><strong>120+</strong><span>countries reached</span></div><div><strong>1</strong><span>connected platform</span></div></div>
        </div>
      </section>

      <section className="stats" id="company"><div><strong>120+</strong><span>Countries served</span></div><div><strong>98%</strong><span>On-time delivery</span></div><div><strong>24/7</strong><span>Customer support</span></div><div><strong>15k</strong><span>Shipments monthly</span></div></section>
      <footer id="contact"><Logo /><p>Moving your world forward.</p><a className="footer-contact" href="mailto:Fastlinkdeliveryy@outlook.com">Fastlinkdeliveryy@outlook.com</a></footer>
    </main>
  )
}
