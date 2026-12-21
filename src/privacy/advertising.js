// Shared consent format for homezai.com and app.homezai.com. No tracking at import.
export const PIXEL_ID = '1049012837507487'
export const CONSENT_COOKIE = 'homezai_privacy_v1'
export const CONSENT_EVENT = 'homezai:privacy-change'
const MAX_AGE = 180 * 24 * 60 * 60

export function readConsent(doc = globalThis.document) {
  try {
    const raw = doc.cookie.split('; ').find((part) => part.startsWith(CONSENT_COOKIE + '='))?.split('=')[1]
    const value = JSON.parse(decodeURIComponent(raw || ''))
    if (value.v !== 1 || typeof value.analytics !== 'boolean' || typeof value.marketing !== 'boolean' ||
        !Number.isFinite(value.at) || value.at > Date.now() || Date.now() - value.at >= MAX_AGE * 1000) return null
    return value
  } catch { return null }
}

export function saveConsent(choices, win = window) {
  const value = { v: 1, analytics: choices.analytics === true, marketing: choices.marketing === true, at: Date.now() }
  const host = win.location.hostname
  const domain = host === 'homezai.com' || host.endsWith('.homezai.com') ? '; Domain=homezai.com' : ''
  const secure = win.location.protocol === 'https:' ? '; Secure' : ''
  win.document.cookie = CONSENT_COOKIE + '=' + encodeURIComponent(JSON.stringify(value)) + '; Path=/; Max-Age=' + MAX_AGE + '; SameSite=Lax' + domain + secure
  win.dispatchEvent(new win.Event(CONSENT_EVENT))
  return readConsent(win.document)
}

export function clearTrackingCookies(win = window) {
  for (const raw of win.document.cookie.split('; ')) {
    const name = raw.split('=')[0]
    if (!/^(_fbp|_fbc|_ga(?:_.*)?)$/.test(name)) continue
    for (const domain of ['', '; Domain=homezai.com', '; Domain=' + win.location.hostname]) {
      win.document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax' + domain
    }
  }
}

const STANDARD = new Set(['PageView', 'CompleteRegistration', 'Contact', 'Lead', 'Subscribe'])
const CUSTOM = new Set(['PricingView', 'FeatureView', 'SignUpClick', 'DemoRequest', 'RegistrationAbandoned'])
const PARAMETERS = new Set(['content_name', 'content_category', 'button_location', 'value', 'currency', 'status'])

// The pixel runs in a disposable same-origin document with a clean URL and no
// referrer or form fields. It cannot observe the parent SPA's history changes.
// Removing that document stops its timers/listeners when consent or scope ends.
export function createAdvertisingController(win, isInScope = () => true) {
  let frame = null
  let ready = false
  let pending = []
  let lastPage = null
  const seen = new Set()
  const views = new Set()
  const allowed = () => isInScope() && readConsent(win.document)?.marketing === true
  const stop = () => {
    frame?.remove()
    frame = null
    ready = false
    pending = []
    lastPage = null
    views.clear()
  }
  const send = (event) => {
    if (!allowed()) { stop(); return }
    frame?.contentWindow?.postMessage(event, win.location.origin)
  }
  const onMessage = (event) => {
    if (event.origin !== win.location.origin || event.source !== frame?.contentWindow || event.data?.type !== 'homezai:pixel-ready') return
    if (!allowed()) { stop(); return }
    ready = true
    const queued = pending
    pending = []
    queued.forEach(send)
  }
  win.addEventListener('message', onMessage)
  const ensure = () => {
    if (!allowed()) { stop(); return false }
    if (!frame) {
      frame = win.document.createElement('iframe')
      frame.hidden = true
      frame.title = 'Advertising measurement'
      frame.setAttribute('aria-hidden', 'true')
      frame.referrerPolicy = 'no-referrer'
      frame.src = '/meta-pixel.html'
      win.document.body.appendChild(frame)
    }
    return true
  }
  function track(name, params = {}, receipt) {
    if ((!STANDARD.has(name) && !CUSTOM.has(name)) || !ensure()) return false
    if (receipt) {
      if (seen.has(receipt)) return false
      try {
        if (win.localStorage.getItem('homezai:meta:' + receipt)) return false
        // If durable dedupe is unavailable, skip conversions rather than count
        // them again on every refresh. Never store email or other form data.
        win.localStorage.setItem('homezai:meta:' + receipt, '1')
      } catch { return false }
      seen.add(receipt)
    }
    const clean = Object.fromEntries(Object.entries(params).filter(([key, value]) => PARAMETERS.has(key) &&
      (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value)))))
    const event = { type: 'homezai:pixel-event', name, custom: CUSTOM.has(name), params: clean, path: win.location.pathname }
    if (ready) send(event)
    else pending.push(event)
    return true
  }
  function pageView() {
    if (!allowed()) { stop(); return false }
    const path = win.location.pathname
    if (lastPage === path) return false
    views.clear()
    if (!track('PageView')) return false
    lastPage = path
    return true
  }
  function view(name, params) {
    const key = name + ':' + (params?.content_name || '')
    if (views.has(key)) return false
    if (!track(name, params)) return false
    views.add(key)
    return true
  }
  return { track, view, pageView, stop, destroy() { stop(); win.removeEventListener('message', onMessage) } }
}
