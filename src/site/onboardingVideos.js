/*
 * YouTube walkthroughs for the Pricing page onboarding steps, keyed by step title.
 * Supplied by Brian on 2026-11-30. A step without an entry shows its written
 * guidance alone, so adding the AI showing operator video later is one line here.
 */
export const ONBOARDING_VIDEO_IDS = {
  'Profile set up': 'EEcJfInWZ0I',
  'Showing scheduling': 'nWn_uTyGOiQ',
  'Listing analytics': 'ciKI3c3r_N8',
}

export const ONBOARDING_STEP_TITLES = ['Profile set up', 'Showing scheduling', 'AI showing operator', 'Listing analytics']

export function onboardingEmbedUrl(videoId) {
  return `https://www.youtube-nocookie.com/embed/${videoId}`
}
