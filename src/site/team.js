/*
 * Leadership team for the About page "Our Team" section, in the order of Brian's
 * Figma mockup (2026-12-07). Jason's bio also includes Nina's 2026-12-12 copy.
 * The other bios remain the short Figma copy. All six members have
 * 4:3 WebP headshots; a member without a verified LinkedIn URL gets no link, and
 * the card component still falls back to a "Photo coming soon" placeholder if a
 * future member has no photo.
 */
export const TEAM_INTRO =
  'Real estate runs on relationships. Our team combines brokerage experience, product building, engineering, partnerships, and firsthand ownership to make AI useful without losing the human connection.'

export const TEAM_MEMBERS = [
  {
    name: 'Ninoska “Nina” Fabbri',
    title: 'Founder & Chief Executive Officer',
    photo: '/images/team/nina-fabbri.webp',
    photoWidth: 800,
    photoHeight: 600,
    linkedin: 'https://www.linkedin.com/in/ninoska-nina-fabbri-071b5242/',
    bio: 'Nina founded Homezai after building a career across residential real estate, business partnerships, and emerging technology. She previously led Business Partnerships at HomeServices of America, owned and exited a Miami brokerage, and invested early in blockchain-enabled real estate.',
  },
  {
    name: 'Brian Schoedel',
    title: 'Vice President',
    photo: '/images/team/brian-schoedel.webp',
    photoWidth: 337,
    photoHeight: 253,
    linkedin: 'https://www.linkedin.com/in/brianschoedel/',
    bio: 'Brian brings founder-level product and commercial experience to Homezai. A co-founder of Testimonial Tree and former Gartner leader, he connects what technology can do with what customers will adopt—turning AI-augmented showing coordination into a practical, scalable offering.',
  },
  {
    name: 'John L.',
    title: 'Director of AI and Engineering',
    photo: '/images/team/john-l.webp',
    photoWidth: 500,
    photoHeight: 375,
    linkedin: null,
    bio: 'John leads the engineering behind Homezai’s AI-augmented showing platform. His background spans FAANG engineering, AI-enabled tools, enterprise applications, and scalable systems, helping turn Homezai’s product vision into reliable software built for growth.',
  },
  {
    name: 'Ashley Ogden',
    title: 'Strategic Partnerships',
    photo: '/images/team/ashley-ogden.webp',
    photoWidth: 500,
    photoHeight: 375,
    linkedin: 'https://www.linkedin.com/in/ashleydogden/',
    bio: 'Ashley has built her career turning complex products and partnerships into commercial growth across Zillow, Zillow Offers, Cin7, and RentSpree. At Homezai, she creates pathways to scale through relationships with agents, brokerages, MLSs, and industry organizations.',
  },
  {
    name: 'Suzanne Vetillart',
    title: 'Advisor',
    photo: '/images/team/suzanne-vetillart.webp',
    photoWidth: 800,
    photoHeight: 600,
    linkedin: 'https://www.linkedin.com/in/suzanne-vetillart-009135159/',
    bio: 'Suzanne brings the perspective of a business builder and active real estate operator. Her experience building consumer businesses and managing multifamily properties helps Homezai connect its technology with the practical needs of working real estate professionals.',
  },
  {
    name: 'Jason Kahan',
    title: 'Co-Founder & Investor',
    photo: '/images/team/jason-kahan.webp',
    photoWidth: 448,
    photoHeight: 336,
    linkedin: null,
    bio: "Jason supports Homezai as a co-founder and investor, helping the team build for long-term impact in real estate. Jason Kahan is a serial entrepreneur with more than 30 years of experience founding, buying, and selling companies across transportation, vocational education, sports management, technology, hospitality, and manufacturing. He was a principal in the development and sale of Yellow Group, the second-largest taxi company in the U.S. He was also an investor and principal in American Diesel Training Centers, vocational schools for trades including AI workers and HVAC, which was sold to Penske Group in 2025. He is currently a founding partner of Homezai/Jasnin, as well as CEO and owner of The Worldwide Group, a manufacturer focused on critical materials and reshoring the American manufacturing base and supply chain.",
  },
]
