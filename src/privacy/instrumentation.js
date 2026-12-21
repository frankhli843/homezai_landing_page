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
  if (typeof window === 'undefined') return
  if (!readConsent()?.analytics) {
    window['ga-disable-G-VJ5C0CSR0B'] = true
    if (gaLoaded) {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
      // A different tab or the app can withdraw the root-domain cookie. Remove
      // the already-loaded third-party runtime on the next consent sync too.
      gaLoaded = false
      window.location.reload()
    }
    return
  }
  if (gaLoaded) return
  window['ga-disable-G-VJ5C0CSR0B'] = false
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
