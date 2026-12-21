import { useEffect, useState } from 'react'
import { clearTrackingCookies, readConsent, saveConsent } from './advertising.js'
import { OPEN_EVENT, openCookiePreferences, useConsentSnapshot } from './consentStore.js'
import './cookies.css'

export default function CookiePreferences() {
  const snapshot = useConsentSnapshot()
  const consent = JSON.parse(snapshot)
  const [open, setOpen] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const show = () => {
      const current = readConsent()
      setAnalytics(current?.analytics || false)
      setMarketing(current?.marketing || false)
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, show)
    return () => window.removeEventListener(OPEN_EVENT, show)
  }, [])
  function choose(choices) {
    const previous = readConsent()
    const saved = saveConsent(choices)
    if (!saved) { setError('Your browser could not save this choice. Optional tracking remains off.'); return }
    if (!saved.marketing || !saved.analytics) clearTrackingCookies()
    setOpen(false)
    if (previous?.analytics && !saved.analytics) {
      window['ga-disable-G-VJ5C0CSR0B'] = true
      window.location.reload()
    }
  }
  if (consent && !open) return null
  return (
    <section className="privacy-banner" role="region" aria-labelledby="privacy-title">
      <div className="privacy-copy">
        <h2 id="privacy-title">Your cookie choices</h2>
        <p>We use essential cookies to keep Homezai working. With your permission, Google Analytics helps us understand visits, and Meta measures ads and helps us retarget visitors on Facebook and Instagram.</p>
        <p>Optional cookies stay off until you accept. Change your choice using Cookie preferences. <a href="/privacy">Privacy Policy</a></p>
        {open && <div className="privacy-options">
          <label><input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Analytics cookies (Google Analytics)</label>
          <label><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> Advertising cookies (Meta Pixel)</label>
        </div>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="privacy-actions">
        <button type="button" onClick={() => choose({ analytics: true, marketing: true })}>Accept all</button>
        <button type="button" onClick={() => choose({ analytics: false, marketing: false })}>Decline optional</button>
        {open ? <button type="button" onClick={() => choose({ analytics, marketing })}>Save preferences</button> : <button type="button" onClick={openCookiePreferences}>Manage preferences</button>}
        {open && consent && <button type="button" onClick={() => setOpen(false)}>Cancel</button>}
      </div>
    </section>
  )
}
