import { expect } from '@playwright/test'
import { CONSENT_COOKIE } from '../../src/privacy/advertising.js'

// Optional tracking is off until the visitor chooses. Positive tracking tests must
// state the consent they rely on; these helpers produce the exact stored choice.
export const CONSENT_STATES = {
  unknown: null,
  declined: { analytics: false, marketing: false },
  marketingOnly: { analytics: false, marketing: true },
  analyticsOnly: { analytics: true, marketing: false },
}

// Persisted prior consent, in the same cookie format the banner writes.
export async function persistConsent(context, baseURL, choices) {
  if (!choices) return
  const value = { v: 1, analytics: choices.analytics, marketing: choices.marketing, at: Date.now() - 1000 }
  await context.addCookies([{
    name: CONSENT_COOKIE,
    value: encodeURIComponent(JSON.stringify(value)),
    url: new URL(baseURL).origin,
    sameSite: 'Lax',
  }])
}

// Native category choice through the visible banner: analytics on, advertising off.
export async function chooseAnalyticsOnly(page) {
  await page.getByRole('button', { name: 'Manage preferences' }).click()
  await page.getByLabel('Analytics cookies (Google Analytics)').check()
  await expect(page.getByLabel('Advertising cookies (Meta Pixel)')).not.toBeChecked()
  await page.getByRole('button', { name: 'Save preferences' }).click()
  await expect(page.getByRole('heading', { name: 'Your cookie choices' })).toHaveCount(0)
}

// The analytics runtime is present and the advertising runtime is not.
export async function expectAnalyticsOnlyRuntime(page) {
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(1)
  await expect(page.locator('iframe[src="/meta-pixel.html"]')).toHaveCount(0)
}
