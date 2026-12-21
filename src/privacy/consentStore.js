import { useSyncExternalStore } from 'react'
import { CONSENT_EVENT, readConsent } from './advertising.js'
export const OPEN_EVENT = 'homezai:open-privacy'
export function openCookiePreferences() { window.dispatchEvent(new Event(OPEN_EVENT)) }
function subscribe(listener) {
  const refresh = () => listener()
  for (const name of [CONSENT_EVENT, 'focus', 'pageshow', 'visibilitychange']) window.addEventListener(name, refresh)
  return () => { for (const name of [CONSENT_EVENT, 'focus', 'pageshow', 'visibilitychange']) window.removeEventListener(name, refresh) }
}
export function useConsentSnapshot() {
  return useSyncExternalStore(subscribe, () => JSON.stringify(readConsent()), () => 'null')
}
