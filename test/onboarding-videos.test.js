import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import test from 'node:test'

import { ONBOARDING_STEP_TITLES, ONBOARDING_VIDEO_IDS, onboardingEmbedUrl } from '../src/site/onboardingVideos.js'

/*
 * Brian's 2026-11-30 request: embed the onboarding training videos directly below
 * the description of each Pricing page onboarding step. Step 03 (AI showing operator)
 * is still being filmed, so it must render as text alone until its id is added.
 */

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pricing = readFileSync(path.join(repoRoot, 'src', 'site', 'pages', 'PricingPage.jsx'), 'utf8')

test('the supplied walkthroughs map to their onboarding steps', () => {
  assert.deepEqual(ONBOARDING_VIDEO_IDS, {
    'Profile set up': 'EEcJfInWZ0I',
    'Showing scheduling': 'nWn_uTyGOiQ',
    'Listing analytics': 'ciKI3c3r_N8',
  })
  for (const title of Object.keys(ONBOARDING_VIDEO_IDS)) {
    assert.ok(ONBOARDING_STEP_TITLES.includes(title), `${title} is not an onboarding step`)
  }
  assert.equal(ONBOARDING_VIDEO_IDS['AI showing operator'], undefined)
})

test('every video id is a bare YouTube id with no share tracking', () => {
  for (const id of Object.values(ONBOARDING_VIDEO_IDS)) {
    assert.match(id, /^[A-Za-z0-9_-]{11}$/)
  }
  assert.equal(onboardingEmbedUrl('EEcJfInWZ0I'), 'https://www.youtube-nocookie.com/embed/EEcJfInWZ0I')
})

test('each step title in the page has a matching video slot below its description', () => {
  for (const title of ONBOARDING_STEP_TITLES) {
    const pattern = new RegExp(`>${title}</h3>\\s*<p[^>]*>[\\s\\S]*?</p>\\s*</div>\\s*</div>\\s*<OnboardingVideo title="${title}" />`)
    assert.match(pricing, pattern, `${title} video must follow its description`)
  }
})

test('the embed is lazy, titled, privacy enhanced and sends only the origin as referrer', () => {
  const component = pricing.slice(pricing.indexOf('function OnboardingVideo'), pricing.indexOf('export default function PricingPage'))
  assert.match(component, /if \(!videoId\) return null/)
  assert.match(component, /loading="lazy"/)
  assert.match(component, /title={`\${title} walkthrough`}/)
  assert.match(component, /referrerPolicy="strict-origin-when-cross-origin"/)
  assert.match(component, /allowFullScreen/)
  assert.match(component, /aspect-video/)
  assert.doesNotMatch(pricing, /si=/)
})

const builtPricing = path.join(repoRoot, 'dist', 'pricing', 'index.html')
test('the prerendered pricing page embeds three videos and none for step 03', { skip: !existsSync(builtPricing) && 'no build in dist/' }, () => {
  const html = readFileSync(builtPricing, 'utf8')
  const section = html.slice(html.indexOf('id="onboarding"'), html.indexOf('id="pricing-tiers"'))
  const frames = [...section.matchAll(/<iframe[^>]*src="([^"]+)"[^>]*title="([^"]+)"/g)].map((m) => [m[1], m[2]])
  assert.deepEqual(frames, [
    ['https://www.youtube-nocookie.com/embed/EEcJfInWZ0I', 'Profile set up walkthrough'],
    ['https://www.youtube-nocookie.com/embed/nWn_uTyGOiQ', 'Showing scheduling walkthrough'],
    ['https://www.youtube-nocookie.com/embed/ciKI3c3r_N8', 'Listing analytics walkthrough'],
  ])
  assert.doesNotMatch(section, /AI showing operator walkthrough/)
  assert.match(section, /one step at a time/, 'the every-step video promise waits for the fourth video')
})
