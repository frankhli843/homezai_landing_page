import { readConsent } from './privacy/advertising.js'
import { trackAdvertising } from './privacy/instrumentation.js'

// GA4 helper for Homezai landing site (G-VJ5C0CSR0B)
// This file provides lightweight wrappers around window.gtag.
// No PII is sent — only structural metadata (page paths, button locations, event categories).

const GA_ID = 'G-VJ5C0CSR0B'

/**
 * Fire a GA4 page_view event. Call this on every React Router location change.
 * @param {string} path - window.location.pathname + search
 * @param {string} [title] - page title (falls back to document.title)
 */
export function trackPageView(path, title) {
  if (typeof window === 'undefined' || !readConsent()?.analytics || typeof window.gtag !== 'function') return
  window.gtag('config', GA_ID, {
    page_path: path.split(/[?#]/)[0],
    page_location: window.location.origin + path.split(/[?#]/)[0],
    page_title: title || document.title,
  })
}

/**
 * Fire a named GA4 event with optional parameters.
 * Never pass user-entered content (names, emails, message body, phone numbers) here.
 * @param {string} eventName - GA4 event name (snake_case recommended)
 * @param {Object} [params] - non-sensitive parameters (location, category, page_path)
 */
export function trackEvent(eventName, params) {
  if (eventName === 'try_now_click' || (eventName === 'try_now_app_click' && params?.cta_label === 'Create a free account')) trackAdvertising('SignUpClick', { button_location: params?.button_location || 'try_now', content_name: eventName })
  if (typeof window === 'undefined' || !readConsent()?.analytics || typeof window.gtag !== 'function') return
  window.gtag('event', eventName, params || {})
}

// Call only with fixed action and placement identifiers, never form values or URLs.
export function trackCtaClick(eventName, buttonLocation) {
  trackEvent(eventName, { button_location: buttonLocation, page_path: window.location.pathname })
}
