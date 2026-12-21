import { createAdvertisingController, readConsent } from './advertising.js'
let controller
export function advertising() {
  if (typeof window === 'undefined') return null
  controller ??= createAdvertisingController(window)
  return controller
}
export function trackAdvertising(name, params, receipt) {
  return advertising()?.track(name, params, receipt) || false
}
let gaLoaded = false
export function syncAnalytics() {
  if (typeof window === 'undefined' || !readConsent()?.analytics || gaLoaded) return
  gaLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  window.gtag('js', new Date())
  window.gtag('config', 'G-VJ5C0CSR0B', { send_page_view: false })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-VJ5C0CSR0B'
  document.head.appendChild(script)
}
