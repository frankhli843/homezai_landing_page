import { expect, test } from '@playwright/test'
import { CONSENT_STATES, chooseAnalyticsOnly, expectAnalyticsOnlyRuntime, persistConsent } from './consent.js'

const MOBILE_VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '375x812', width: 375, height: 812 },
  { name: '430x932', width: 430, height: 932 },
]

const PAGES = ['/', '/pricing/']

async function setupPage(page, baseURL) {
  await page.route('**/*', (route) => new URL(route.request().url()).origin === new URL(baseURL).origin
    ? route.continue() : route.abort())
  await page.addInitScript(() => {
    window.reviewEvents = []
    Object.defineProperty(window, 'gtag', {
      configurable: false,
      get: () => (...args) => window.reviewEvents.push(args),
      set: () => {},
    })
    // Stop external browser/OS navigation while preserving React click handlers.
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a')
      if (link && new URL(link.href).origin !== window.location.origin) event.preventDefault()
    })
  })
}

for (const viewport of MOBILE_VIEWPORTS) {
  for (const path of PAGES) {
    test(`${viewport.name} ${path} shows non-overlapping single-line mobile header CTAs`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await setupPage(page, baseURL)
      await page.goto(path)

      const logo = page.locator('header .site-logo-link')
      const mobileActions = page.locator('header .site-mobile-actions')
      const login = mobileActions.locator('a[href="https://app.homezai.com/"]')
      const tryNow = mobileActions.locator('a[href="/try-now"]')
      const toggle = mobileActions.locator('button.site-mobile-menu-toggle')

      await expect(logo).toBeVisible()
      await expect(login).toBeVisible()
      await expect(tryNow).toBeVisible()
      await expect(toggle).toBeVisible()
      await expect(login).toHaveText('LOG IN')
      await expect(tryNow).toHaveText('TRY NOW')

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth)

      const boxes = await Promise.all([logo, login, tryNow, toggle].map((locator) => locator.boundingBox()))
      for (const box of boxes) {
        expect(box).not.toBeNull()
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
        expect(box.height).toBeGreaterThanOrEqual(44)
      }

      const [logoBox, loginBox, tryNowBox, toggleBox] = boxes
      expect(loginBox.height).toBeLessThanOrEqual(48)
      expect(tryNowBox.height).toBeLessThanOrEqual(48)
      expect(toggleBox.width).toBeGreaterThanOrEqual(44)

      // Strict left-to-right non-overlapping order on one line.
      expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(loginBox.x + 0.5)
      expect(loginBox.x + loginBox.width).toBeLessThanOrEqual(tryNowBox.x + 0.5)
      expect(tryNowBox.x + tryNowBox.width).toBeLessThanOrEqual(toggleBox.x + 0.5)
    })
  }
}

test('mobile header stays sticky after scroll and emits exact gtag events on click', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await setupPage(page, baseURL)
  await page.goto('/')
  await chooseAnalyticsOnly(page)
  await expectAnalyticsOnlyRuntime(page)

  await page.evaluate(() => window.scrollTo(0, 600))
  const headerTop = await page.locator('header').evaluate((el) => Math.round(el.getBoundingClientRect().top))
  expect(headerTop).toBe(0)

  const mobileActions = page.locator('header .site-mobile-actions')
  const login = mobileActions.locator('a[href="https://app.homezai.com/"]')
  const tryNow = mobileActions.locator('a[href="/try-now"]')
  await expect(login).toBeVisible()
  await expect(tryNow).toBeVisible()

  await login.click()
  expect(await page.evaluate(() => window.reviewEvents.filter((args) => args[0] === 'event'))).toEqual([
    ['event', 'app_login_click', { button_location: 'navbar', page_path: '/' }],
  ])

  await page.evaluate(() => { window.reviewEvents = [] })
  await tryNow.click()
  await expect(page).toHaveURL(/\/try-now\/?$/)
  expect(await page.evaluate(() => window.reviewEvents.filter((args) => args[0] === 'event'))).toEqual([
    ['event', 'try_now_click', { button_location: 'navbar', page_path: '/' }],
  ])
})

for (const viewport of MOBILE_VIEWPORTS) {
  test(`${viewport.name} mobile menu puts LOG IN and TRY NOW above About Us and closes on navigation`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await persistConsent(context, baseURL, CONSENT_STATES.analyticsOnly)
    await setupPage(page, baseURL)
    await page.goto('/')
    await expectAnalyticsOnlyRuntime(page)

    await page.getByRole('button', { name: 'Open navigation' }).click()
    const mobileNav = page.locator('#mobile-navigation')
    await expect(mobileNav).toBeVisible()

    const menuLogin = mobileNav.locator('a[href="https://app.homezai.com/"]')
    const menuTryNow = mobileNav.locator('a[href="/try-now"]')
    const aboutLink = mobileNav.locator('a', { hasText: 'About Us' }).first()

    await expect(menuLogin).toBeVisible()
    await expect(menuTryNow).toBeVisible()
    await expect(aboutLink).toBeVisible()

    const domOrderOk = await mobileNav.evaluate((nav) => {
      const links = [...nav.querySelectorAll('a')]
      const loginIdx = links.findIndex((a) => a.getAttribute('href') === 'https://app.homezai.com/')
      const tryNowIdx = links.findIndex((a) => a.getAttribute('href') === '/try-now')
      const aboutIdx = links.findIndex((a) => a.textContent.trim() === 'About Us')
      return loginIdx !== -1 && tryNowIdx !== -1 && aboutIdx !== -1 && loginIdx < tryNowIdx && tryNowIdx < aboutIdx
    })
    expect(domOrderOk).toBe(true)

    const [loginBox, tryNowBox, aboutBox] = await Promise.all([
      menuLogin.boundingBox(),
      menuTryNow.boundingBox(),
      aboutLink.boundingBox(),
    ])
    expect(loginBox.y).toBeLessThan(tryNowBox.y)
    expect(tryNowBox.y).toBeLessThan(aboutBox.y)
    expect(loginBox.y).toBeGreaterThanOrEqual(0)
    expect(loginBox.y + loginBox.height).toBeLessThanOrEqual(viewport.height)
    expect(tryNowBox.y).toBeGreaterThanOrEqual(0)
    expect(tryNowBox.y + tryNowBox.height).toBeLessThanOrEqual(viewport.height)

    // Clicking LOG IN inside the opened menu emits analytics and closes the menu.
    await menuLogin.click()
    await expect(page.locator('#mobile-navigation')).toHaveCount(0)
    expect(await page.evaluate(() => window.reviewEvents.filter((args) => args[0] === 'event'))).toEqual([
      ['event', 'app_login_click', { button_location: 'navbar', page_path: '/' }],
    ])

    // Reopen and verify TRY NOW inside the menu navigates and closes the menu.
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await expect(mobileNav).toBeVisible()
    await menuTryNow.click()
    await expect(page).toHaveURL(/\/try-now\/?$/)
    await expect(page.locator('#mobile-navigation')).toHaveCount(0)
  })
}

test('mobile menu LOG IN without a consent choice sends no GA4 event', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await setupPage(page, baseURL)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Your cookie choices' })).toBeVisible()
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.locator('#mobile-navigation a[href="https://app.homezai.com/"]').click()
  await expect(page.locator('#mobile-navigation')).toHaveCount(0)
  expect(await page.evaluate(() => window.reviewEvents)).toEqual([])
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0)
})

for (const path of PAGES) {
  test(`1440x900 ${path} hides mobile header actions and preserves desktop navigation`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await setupPage(page, baseURL)
    await page.goto(path)

    await expect(page.locator('header .site-mobile-actions')).not.toBeVisible()
    const desktopNav = page.locator('header nav[aria-label="Main navigation"]')
    await expect(desktopNav).toBeVisible()
    for (const label of ['About Us', 'Pricing', 'Partners', 'LOG IN', 'TRY NOW']) {
      await expect(desktopNav.locator('a', { hasText: label }).first()).toBeVisible()
    }

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth)
  })
}
