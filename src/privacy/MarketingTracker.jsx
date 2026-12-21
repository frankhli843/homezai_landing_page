import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { advertising, syncAnalytics } from './instrumentation.js'
import { useConsentSnapshot } from './consentStore.js'
import { trackPageView } from '../analytics.js'

export default function MarketingTracker() {
  const { pathname: rawPathname } = useLocation()
  const pathname = rawPathname.replace(/\/+$/, '') || '/'
  const consent = useConsentSnapshot()
  useEffect(() => {
    const pixel = advertising()
    syncAnalytics()
    const choices = JSON.parse(consent)
    if (!choices?.marketing) pixel.stop()
    else {
      pixel.pageView()
      if (pathname === '/pricing') pixel.view('PricingView', { content_name: 'pricing' })
      if (pathname === '/benefits') pixel.view('FeatureView', { content_name: 'benefits' })
    }
    if (choices?.analytics) trackPageView(pathname, document.title)
    if (!choices?.marketing || typeof IntersectionObserver === 'undefined') return
    const section = document.getElementById('features')
    if (!section) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        pixel.view('FeatureView', { content_name: pathname === '/pricing' ? 'pricing_features' : 'home_features' })
        observer.disconnect()
      }
    }, { threshold: 0.25 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [pathname, consent])
  return null
}
