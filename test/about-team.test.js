import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import test from 'node:test'

import { TEAM_INTRO, TEAM_MEMBERS } from '../src/site/team.js'

/*
 * Brian's 2026-12-07 request: an "Our Team" section on the About page with the six
 * leadership cards from his Figma mockup, three per row on desktop. All six members
 * have 4:3 WebP headshots supplied; still only four people have a verified LinkedIn URL
 * (John and Jason get no link at all). The bios are the short Figma copy, never the
 * reference document, which carries internal editorial remarks.
 */

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const about = readFileSync(path.join(repoRoot, 'src', 'site', 'pages', 'AboutPage.jsx'), 'utf8')
const EDITORIAL_REMARKS = [/supplied profile/i, /supplied biography/i, /should be documented/i, /investor publication/i, /for investors/i]

const VERIFIED_LINKEDIN = {
  'Ninoska “Nina” Fabbri': 'https://www.linkedin.com/in/ninoska-nina-fabbri-071b5242/',
  'Brian Schoedel': 'https://www.linkedin.com/in/brianschoedel/',
  'Ashley Ogden': 'https://www.linkedin.com/in/ashleydogden/',
  'Suzanne Vetillart': 'https://www.linkedin.com/in/suzanne-vetillart-009135159/',
}

test('six team members in the mockup order with their titles', () => {
  assert.deepEqual(
    TEAM_MEMBERS.map((member) => [member.name, member.title]),
    [
      ['Ninoska “Nina” Fabbri', 'Founder & Chief Executive Officer'],
      ['Brian Schoedel', 'Vice President'],
      ['John L.', 'Director of AI and Engineering'],
      ['Ashley Ogden', 'Strategic Partnerships'],
      ['Suzanne Vetillart', 'Advisor'],
      ['Jason Kahan', 'Co-Founder & Investor'],
    ],
  )
  for (const member of TEAM_MEMBERS) assert.ok(member.bio.length > 40, `${member.name} has no bio`)
})

test('LinkedIn links exist only for the four verified profiles', () => {
  const linked = Object.fromEntries(TEAM_MEMBERS.filter((member) => member.linkedin).map((member) => [member.name, member.linkedin]))
  assert.deepEqual(linked, VERIFIED_LINKEDIN)
  assert.equal(TEAM_MEMBERS.find((member) => member.name === 'John L.').linkedin, null)
  assert.equal(TEAM_MEMBERS.find((member) => member.name === 'Jason Kahan').linkedin, null)
})

test('no reference document editorial remark is published', () => {
  const copy = [TEAM_INTRO, ...TEAM_MEMBERS.map((member) => member.bio)].join('\n')
  for (const remark of EDITORIAL_REMARKS) {
    assert.doesNotMatch(copy, remark)
    assert.doesNotMatch(about, remark)
  }
})

test('every photo is a small 4:3 WebP image with its intrinsic size declared', () => {
  for (const member of TEAM_MEMBERS) {
    assert.match(member.photo, /^\/images\/team\/[a-z-]+\.webp$/)
    const file = path.join(repoRoot, 'public', member.photo)
    assert.ok(existsSync(file), `${member.photo} is missing`)
    assert.ok(statSync(file).size < 80_000, `${member.photo} is too large for the web`)
    const header = readFileSync(file).subarray(0, 12).toString('latin1')
    assert.ok(header.startsWith('RIFF') && header.endsWith('WEBP'), `${member.photo} is not WebP`)
    // Within a pixel of 4:3; Brian's 337px source cannot divide exactly.
    assert.ok(Math.abs(member.photoWidth * 3 - member.photoHeight * 4) <= 4, `${member.name} photo is not 4:3`)
  }
  const jason = TEAM_MEMBERS.find((member) => member.name === 'Jason Kahan')
  assert.equal(jason.photo, '/images/team/jason-kahan.webp')
  assert.equal(jason.photoWidth, 448)
  assert.equal(jason.photoHeight, 336)
  assert.match(about, /Photo coming soon/)
})

test('the section sits between the mission and the vision, with lazy images and safe new tab links', () => {
  const mission = about.indexOf('<section id="our-mission"')
  const team = about.indexOf('<section id="our-team"')
  const vision = about.indexOf('<section id="our-vision"')
  assert.ok(mission >= 0 && mission < team && team < vision)
  const card = about.slice(about.indexOf('function TeamCard'), about.indexOf('export default function AboutPage'))
  assert.match(card, /loading="lazy"/)
  assert.match(card, /width={member\.photoWidth}/)
  assert.match(card, /alt={`\${member\.name}, \${member\.title} at Homezai`}/)
  assert.match(card, /{member\.linkedin && \(/)
  assert.match(card, /target="_blank"/)
  assert.match(card, /rel="noopener noreferrer"/)
  assert.match(card, /aria-label={`\${member\.name} on LinkedIn`}/)
})

// The site has no Tailwind compiler: utilities come from the static src/site/figma.css,
// so a class missing there silently renders nothing.
test('every utility class in the team section exists in figma.css', () => {
  const css = readFileSync(path.join(repoRoot, 'src', 'site', 'figma.css'), 'utf8')
  const section = about.slice(about.indexOf('function TeamCard'), about.indexOf('<section id="our-vision"'))
  const markers = new Set(['group', 'lucide', 'lucide-user-round', 'lucide-linkedin'])
  const classes = [...new Set([...section.matchAll(/className="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)))]
  assert.ok(classes.includes('aspect-[4/3]') && classes.includes('lg:grid-cols-[0.38fr_0.62fr]'))
  for (const name of classes) {
    if (markers.has(name)) continue
    const selector = '.' + name.replace(/[:[\]./#]/g, (c) => '\\' + c)
    // A rule follows the selector directly, or a :hover/:focus state, or closes a group-hover :is().
    assert.ok(['{', ':', ')'].some((next) => css.includes(selector + next)), `${name} has no rule in figma.css`)
  }
})

const builtAbout = path.join(repoRoot, 'dist', 'about', 'index.html')
test('the prerendered about page shows six cards and exactly four LinkedIn links', { skip: !existsSync(builtAbout) && 'no build in dist/' }, () => {
  const html = readFileSync(builtAbout, 'utf8')
  const section = html.slice(html.indexOf('id="our-team"'), html.indexOf('id="our-vision"'))
  const names = [...section.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])
  assert.deepEqual(names, TEAM_MEMBERS.map((member) => member.name))
  const links = [...section.matchAll(/<a href="([^"]+)"[^>]*aria-label="([^"]+)"/g)].map((m) => [m[1], m[2]])
  assert.deepEqual(links, Object.entries(VERIFIED_LINKEDIN).map(([name, url]) => [url, `${name} on LinkedIn`]))
  assert.equal([...section.matchAll(/<img /g)].length, 6)
  assert.equal([...section.matchAll(/loading="lazy"/g)].length, 6)
  assert.match(section, /src="\/images\/team\/jason-kahan\.webp"/)
  assert.match(section, /alt="Jason Kahan, Co-Founder (?:&amp;|&) Investor at Homezai"/)
  assert.doesNotMatch(section, /Photo coming soon/)
})

test('no editorial remark appears anywhere in the built site', { skip: !existsSync(builtAbout) && 'no build in dist/' }, () => {
  const files = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/\.(html|js|css|json|xml|txt)$/.test(entry.name)) files.push(full)
    }
  }
  walk(path.join(repoRoot, 'dist'))
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const remark of [/supplied profile/i, /should be documented/i, /investor publication/i]) {
      assert.doesNotMatch(text, remark, `${path.relative(repoRoot, file)} contains ${remark}`)
    }
  }
})

// The approved public identity must also cover bio text and asset URLs.
test('public team content uses the approved pseudonym throughout', () => {
  const member = TEAM_MEMBERS[2]
  assert.equal(member.name, 'John L.')
  assert.equal(member.title, 'Director of AI and Engineering')
  assert.match(member.bio, /^John leads /)
  assert.equal(member.photo, '/images/team/john-l.webp')
  assert.doesNotMatch(JSON.stringify(TEAM_MEMBERS), /frank/i)
  if (existsSync(builtAbout)) {
    const html = readFileSync(builtAbout, 'utf8')
    assert.match(html, /John L\./)
    assert.match(html, /Director of AI and Engineering/)
    assert.doesNotMatch(html, /frank/i)
  }
})
