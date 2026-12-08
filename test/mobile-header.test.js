import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import test from 'node:test'

import { APP_URL } from '../src/site/navigation.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const headerSource = readFileSync(path.join(repoRoot, 'src', 'site', 'Header.jsx'), 'utf8')
const siteCssSource = readFileSync(path.join(repoRoot, 'src', 'site', 'site.css'), 'utf8')

test('mobile header actions bar exposes LOG IN and TRY NOW alongside the menu toggle', () => {
  const actionsMatch = headerSource.match(
    /<div className="site-mobile-actions[^"]*md:hidden"[\s\S]*?<button[\s\S]*?<\/button>\s*<\/div>/,
  )
  assert.ok(actionsMatch, 'Header.jsx must render .site-mobile-actions container with md:hidden')
  const actions = actionsMatch[0]
  assert.match(actions, /href=\{APP_URL\}[\s\S]*?trackCtaClick\('app_login_click', 'navbar'\)[\s\S]*?>\s*LOG IN\s*<\/a>/)
  assert.match(actions, /<Link to="\/try-now"[\s\S]*?trackCtaClick\('try_now_click', 'navbar'\)[\s\S]*?>\s*TRY NOW\s*<\/Link>/)
  assert.match(actions, /className="[^"]*site-mobile-menu-toggle[^"]*"/)
})

test('mobile navigation menu places LOG IN and TRY NOW above NAV_GROUPS', () => {
  const mobileNavMatch = headerSource.match(/<nav id="mobile-navigation"[\s\S]*?<\/nav>/)
  assert.ok(mobileNavMatch, 'Header.jsx must render #mobile-navigation')
  const mobileNav = mobileNavMatch[0]

  const loginIndex = mobileNav.indexOf("trackCtaClick('app_login_click', 'navbar')")
  const tryNowIndex = mobileNav.indexOf("trackCtaClick('try_now_click', 'navbar')")
  const navGroupsIndex = mobileNav.indexOf('NAV_GROUPS.map')

  assert.ok(loginIndex !== -1, 'mobile menu must include LOG IN CTA')
  assert.ok(tryNowIndex !== -1, 'mobile menu must include TRY NOW CTA')
  assert.ok(navGroupsIndex !== -1, 'mobile menu must render NAV_GROUPS')
  assert.ok(loginIndex < navGroupsIndex, 'LOG IN must appear before NAV_GROUPS in #mobile-navigation')
  assert.ok(tryNowIndex < navGroupsIndex, 'TRY NOW must appear before NAV_GROUPS in #mobile-navigation')
})

test('site.css enforces 44px touch targets and scopes mobile overrides below 48rem', () => {
  const mediaStart = siteCssSource.indexOf('@media not all and (min-width: 48rem)')
  assert.ok(mediaStart !== -1, 'site.css must wrap mobile header rules inside @media not all and (min-width: 48rem)')

  const beforeMedia = siteCssSource.slice(0, mediaStart)
  for (const mobileClass of [
    '.site-mobile-actions',
    '.site-mobile-cta',
    '.site-mobile-menu-toggle',
    '.site-mobile-menu-ctas',
    '.site-logo-img',
    '.site-header-bar',
  ]) {
    assert.ok(!beforeMedia.includes(mobileClass), `${mobileClass} must not be styled outside the < 48rem media query`)
  }

  const mobileSection = siteCssSource.slice(mediaStart)
  const ctaRule = mobileSection.match(/\.site-mobile-cta\s*\{[^}]*\}/)
  const toggleRule = mobileSection.match(/\.site-mobile-menu-toggle\s*\{[^}]*\}/)
  assert.ok(ctaRule, 'site.css must define .site-mobile-cta inside the mobile media query')
  assert.ok(toggleRule, 'site.css must define .site-mobile-menu-toggle inside the mobile media query')
  assert.match(ctaRule[0], /min-height:\s*44px/)
  assert.match(toggleRule[0], /min-height:\s*44px/)
  assert.match(toggleRule[0], /min-width:\s*44px/)
})

for (const [label, htmlPath] of [
  ['home', path.join(repoRoot, 'dist', 'index.html')],
  ['pricing', path.join(repoRoot, 'dist', 'pricing', 'index.html')],
]) {
  test(`prerendered ${label} HTML includes mobile header CTAs and intact desktop nav`, {
    skip: !existsSync(htmlPath) && `no build at ${path.relative(repoRoot, htmlPath)}`,
  }, () => {
    const html = readFileSync(htmlPath, 'utf8')
    const desktopNav = html.match(/<nav class="hidden items-center gap-6 md:flex" aria-label="Main navigation">[\s\S]*?<\/nav>/)
    assert.ok(desktopNav, `${label} HTML must keep desktop Main navigation intact`)
    for (const item of ['About Us', 'Pricing', 'Partners', 'LOG IN', 'TRY NOW']) {
      assert.match(desktopNav[0], new RegExp(`>${item}<`))
    }

    const mobileActions = html.match(/<div class="site-mobile-actions[^"]*md:hidden"[\s\S]*?<\/div>/)
    assert.ok(mobileActions, `${label} HTML must include .site-mobile-actions`)
    assert.match(mobileActions[0], new RegExp(`href="${APP_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>\\s*LOG IN\\s*</a>`))
    assert.match(mobileActions[0], /href="\/try-now"[^>]*>\s*TRY NOW\s*<\/a>/)
  })
}
