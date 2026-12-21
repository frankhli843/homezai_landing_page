import { test, expect } from '@playwright/test'
const pixel = /connect\.facebook\.net|facebook\.com\/tr/
const stub = `(() => { const q = window.fbq; q.callMethod = function(action, id, name, params) { if (action !== 'trackSingle' && action !== 'trackSingleCustom') return; const data = new URLSearchParams({id, ev:name, dl:location.href, params:JSON.stringify(params)}); fetch('https://www.facebook.com/tr?' + data).catch(() => {}); }; const queued = q.queue.splice(0); queued.forEach(args => q.callMethod(...args)); })();`
async function intercept(page) {
  const requests = []
  page.on('request', request => { if (pixel.test(request.url())) requests.push(request.url()) })
  await page.route('https://connect.facebook.net/**', route => route.fulfill({ contentType: 'application/javascript', body: stub }))
  await page.route('https://www.facebook.com/tr**', route => route.fulfill({ status: 204, body: '' }))
  await page.route('https://www.googletagmanager.com/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }))
  await page.route('https://js-na2.hsforms.net/**', route => route.abort())
  return requests
}
function events(requests, name) { return requests.filter(url => url.includes('facebook.com/tr?') && new URL(url).searchParams.get('ev') === name) }

test('no optional scripts before choice, decline persists and footer can reopen preferences', async ({ page }) => {
  const requests = await intercept(page)
  await page.goto('/pricing?email=never-forward@example.test')
  await expect(page.getByRole('heading', { name: 'Your cookie choices' })).toBeVisible()
  await page.waitForTimeout(250)
  expect(requests).toEqual([])
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Decline optional' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Your cookie choices' })).toHaveCount(0)
  expect(requests).toEqual([])
  await page.getByRole('button', { name: 'Cookie preferences', exact: true }).click()
  await expect(page.getByLabel('Advertising cookies (Meta Pixel)')).not.toBeChecked()
})
test('acceptance initializes once, sends safe route/CTA payloads, withdrawal removes runtime', async ({ page }) => {
  const requests = await intercept(page)
  await page.goto('/pricing?session_id=private&email=private@example.test')
  await page.getByRole('button', { name: 'Accept all' }).click()
  await expect.poll(() => events(requests, 'PageView').length).toBe(1)
  expect(requests.filter(url => url.includes('fbevents.js'))).toHaveLength(1)
  expect(events(requests, 'PricingView')).toHaveLength(1)
  const event = new URL(events(requests, 'PageView')[0])
  expect(event.searchParams.get('id')).toBe('1049012837507487')
  expect(event.searchParams.get('dl')).toMatch(/\/pricing$/)
  expect(requests.join(' ')).not.toContain('private')
  await page.getByRole('link', { name: 'Try Now', exact: true }).first().click()
  await expect.poll(() => events(requests, 'SignUpClick').length).toBe(1)
  await expect.poll(() => events(requests, 'PageView').length).toBe(2)
  await page.getByRole('button', { name: 'Cookie preferences', exact: true }).click()
  await page.getByRole('button', { name: 'Decline optional' }).click()
  await expect(page.locator('iframe[src="/meta-pixel.html"]')).toHaveCount(0)
  const count = requests.length
  await page.reload()
  expect(requests.length).toBe(count)
})
test('HubSpot success is verified and deduplicated, not a contact page view', async ({ page }) => {
  const requests = await intercept(page)
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Accept all' }).click()
  await expect.poll(() => events(requests, 'PageView').length).toBe(1)
  expect(events(requests, 'Contact')).toHaveLength(0)
  await page.evaluate(() => {
    window.HubSpotFormsV4 = { getFormFromEvent: () => ({ getConversionId: () => 'test-receipt-01' }) }
    const send = formId => window.dispatchEvent(new CustomEvent('hs-form-event:on-submission:success', { detail: { formId, instanceId: 'test' } }))
    send('unknown-form'); send('2d0028b7-cef3-4941-8bdf-99992a68cfd5'); send('2d0028b7-cef3-4941-8bdf-99992a68cfd5')
  })
  await expect.poll(() => events(requests, 'Contact').length).toBe(1)
})
test('marketing can be accepted independently of analytics and policy describes both', async ({ page }) => {
  const requests = await intercept(page)
  await page.goto('/privacy')
  await page.getByRole('button', { name: 'Manage preferences' }).click()
  await page.getByLabel('Advertising cookies (Meta Pixel)').check()
  await page.getByRole('button', { name: 'Save preferences' }).click()
  await expect.poll(() => events(requests, 'PageView').length).toBe(1)
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
  await expect(page.getByText('With advertising consent, Meta Pixel', { exact: false })).toBeVisible()
})

// Serve the same built consent UI under both real production host names through
// browser interception. This tests native Domain/Secure cookie behavior without
// making any production requests or modifying either hosted site.
test('root-domain consent is shared with the app subdomain', async ({ page, context }) => {
  await intercept(page)
  for (const origin of ['https://homezai.com', 'https://app.homezai.com']) {
    await page.route(origin + '/**', async route => {
      const url = new URL(route.request().url())
      const response = await route.fetch({ url: 'http://127.0.0.1:4368' + url.pathname + url.search })
      await route.fulfill({ response })
    })
  }
  await page.goto('https://homezai.com/pricing/')
  await page.getByRole('button', { name: 'Decline optional' }).click()
  const shared = (await context.cookies('https://app.homezai.com/')).find(cookie => cookie.name === 'homezai_privacy_v1')
  expect(shared.domain).toBe('.homezai.com')
  expect(shared.secure).toBe(true)
  expect(shared.sameSite).toBe('Lax')
  await page.goto('https://app.homezai.com/pricing/')
  await expect(page.getByRole('heading', { name: 'Your cookie choices' })).toHaveCount(0)
})
