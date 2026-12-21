import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createAdvertisingController, readConsent, saveConsent, PIXEL_ID } from '../src/privacy/advertising.js'

function browser() {
  const w = new EventTarget()
  w.Event = Event
  w.location = { hostname: 'homezai.com', protocol: 'https:', origin: 'https://homezai.com', pathname: '/' }
  w.localStorage = { map: new Map(), getItem(k) { return this.map.get(k) }, setItem(k, v) { this.map.set(k, v) } }
  const frames = []
  const sent = []
  w.document = { cookie: '', body: { appendChild(frame) { frames.push(frame) } }, createElement() {
    return { setAttribute() {}, remove() { this.removed = true }, contentWindow: { postMessage(data) { sent.push(data) } } }
  } }
  const ready = () => {
    const e = new Event('message')
    Object.assign(e, { origin: w.location.origin, source: frames.at(-1).contentWindow, data: { type: 'homezai:pixel-ready' } })
    w.dispatchEvent(e)
  }
  return { w, frames, sent, ready }
}
test('initial or declined consent creates no pixel document and queues no preconsent actions', () => {
  const { w, frames, sent, ready } = browser()
  const c = createAdvertisingController(w)
  assert.equal(c.track('SignUpClick'), false)
  assert.equal(c.pageView(), false)
  saveConsent({ analytics: true, marketing: false }, w)
  assert.equal(c.track('Contact'), false)
  assert.equal(frames.length, 0)
  saveConsent({ analytics: false, marketing: true }, w)
  c.pageView(); ready()
  assert.deepEqual(sent.map(x => x.name), ['PageView'])
  assert.equal(frames.length, 1)
  assert.equal(PIXEL_ID, '1049012837507487')
})
test('accepted consent initializes once, strips unexpected metadata and deduplicates receipts on reload', () => {
  const { w, frames, sent, ready } = browser()
  saveConsent({ analytics: false, marketing: true }, w)
  const c = createAdvertisingController(w)
  c.pageView(); c.pageView(); ready()
  assert.equal(c.track('Subscribe', { value: 192, currency: 'USD', email: 'private', content_name: 'plan' }, 'receipt:opaque'), true)
  assert.equal(c.track('Subscribe', {}, 'receipt:opaque'), false)
  assert.equal(frames.length, 1)
  assert.equal(sent.length, 2)
  assert.deepEqual(sent[1].params, { value: 192, currency: 'USD', content_name: 'plan' })
  c.destroy()
  const next = createAdvertisingController(w)
  assert.equal(next.track('Subscribe', {}, 'receipt:opaque'), false)
})
test('route scope and withdrawal tear down the entire third-party document', () => {
  const { w, frames, sent, ready } = browser()
  w.location.pathname = '/subscriptions'
  saveConsent({ marketing: true }, w)
  const c = createAdvertisingController(w, () => w.location.pathname === '/subscriptions')
  c.pageView(); ready()
  w.location.pathname = '/book/private'
  assert.equal(c.pageView(), false)
  assert.equal(c.track('Contact'), false)
  assert.equal(frames[0].removed, true)
  assert.equal(sent.length, 1)
  w.location.pathname = '/subscriptions'
  c.pageView()
  saveConsent({ marketing: false }, w)
  assert.equal(c.track('Subscribe'), false)
  assert.equal(frames[1].removed, true)
})
test('malformed, expired and future consent fail closed', () => {
  const { w } = browser()
  for (const cookie of ['homezai_privacy_v1=garbage', ...[-1, Date.now() + 100000].map(at => 'homezai_privacy_v1=' + encodeURIComponent(JSON.stringify({ v: 1, analytics: true, marketing: true, at })))]) {
    w.document.cookie = cookie
    assert.equal(readConsent(w.document), null)
  }
})
test('no HTML beacon or unconditional GA loader can bypass consent', () => {
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.doesNotMatch(index, /facebook\.com\/tr|fbevents|googletagmanager/)
  const frame = readFileSync(new URL('../public/meta-pixel.html', import.meta.url), 'utf8')
  assert.doesNotMatch(frame, /<noscript|<img/)
  assert.match(frame, /parent === window \|\| !consent/)
  assert.match(frame, /autoConfig.*false/)
  assert.match(frame, /no-referrer/)
})
