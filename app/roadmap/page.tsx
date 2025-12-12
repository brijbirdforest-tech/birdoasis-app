import type { Metadata } from 'next';
import Link from 'next/link';
import StartGuideButton from './StartGuideButton';

const heroHighlights = [
  {
    label: 'Landowners Sharing Plots',
    value: '320+',
    detail: 'Listing acreage, soil stories, and desired habitat outcomes.',
  },
  {
    label: 'Caretaker Experts',
    value: '150+',
    detail: 'Agroforestry, conservation, and biodiversity specialists on call.',
  },
  {
    label: 'Visitor Pledges',
    value: '2.4k',
    detail: 'Nature lovers funding maintenance through seasonal visits.',
  },
];

const roleJourneys = [
  {
    role: 'Landowners',
    tagline: 'From land to bird haven',
    blurb:
      'List your property, co-design planting plans with seasoned caretakers, and unlock a nature-positive micro-economy on your own soil.',
    accent: 'from-[#F9A825] via-[#8BC34A] to-[#2E7D32]',
    steps: [
      {
        title: 'Connect with us',
        copy:
          'Sign up and tell us about acreage, slope, water, and your personal vision. We capture baseline diagnostics so the habitat starts strong.',
      },
      {
        title: 'Get matched with a caretaker',
        copy:
          'We introduce verified habitat architects who guide workflows like mixed-species plantings, non-crop vegetation, and pollinator rows.',
      },
      {
        title: 'Implement and transform',
        copy:
          'Follow stepwise plans together—broadleaved patches, deliberate tree persistence, multiple growth stages, and soil-safe interventions.',
      },
      {
        title: 'Welcome visitors and sustain',
        copy:
          'Open the oasis for guided visits. Contributions replenish maintenance funds and keep the canopy thriving year after year.',
      },
    ],
  },
  {
    role: 'Caretakers',
    tagline: 'Share expertise, cultivate biodiversity',
    blurb:
      'Offer ecological intelligence, guide implementation sprints, and weave monitoring systems that prove impact.',
    accent: 'from-[#81C784] via-[#43A047] to-[#1B5E20]',
    steps: [
      {
        title: 'Join as a caretaker',
        copy:
          'Showcase your background—forest management, conservation, hydrology, or bird habitat creation. We highlight your edge.',
      },
      {
        title: 'Get matched with landowners',
        copy:
          'Dive into co-planning sessions. Align on enhancing structural complexity, sustainable thinning, and canopy layering.',
      },
      {
        title: 'Implement and monitor',
        copy:
          'Mentor on-ground teams, set up transects, document brood sightings, and bring research-backed best practices to life.',
      },
      {
        title: 'Continued support and learning',
        copy:
          'Stay the steady hand through seasons—adjust blueprints, introduce native shrubs, and mentor new guardians.',
      },
    ],
  },
  {
    role: 'Visitors',
    tagline: 'Experience nature, support conservation',
    blurb:
      'Explore habitats-in-progress, fund their upkeep, and grow into patrons for thriving bird corridors.',
    accent: 'from-[#A5D6A7] via-[#66BB6A] to-[#1B5E20]',
    steps: [
      {
        title: 'Discover bird forests near you',
        copy:
          'Browse the Bird Oasis map to find sanctuaries shaped by landowners and caretakers. Filter by biome, access, and visiting slots.',
      },
      {
        title: 'Book and contribute',
        copy:
          'Reserve immersive walks, birding weekends, or volunteer residencies. Each booking fuels habitat maintenance budgets.',
      },
      {
        title: 'Become a patron',
        copy:
          'Adopt a favorite oasis with recurring contributions and receive seasonal field notes plus ecological benchmarks.',
      },
    ],
  },
];

const timelinePhases = [
  {
    title: 'Connect & Envision',
    period: 'Weeks 0-2',
    description:
      'Intake calls, soil snapshots, and intent mapping lay the groundwork for regenerative success.',
    landowners:
      'Upload land profiles, photos, and regenerative aspirations so we can triage feasibility quickly.',
    caretakers:
      'Share credentials, niche focus, and availability to become eligible for curated matches.',
    visitors:
      'Explore upcoming oases, shortlist destinations, and subscribe for early birding invites.',
  },
  {
    title: 'Design & Match',
    period: 'Weeks 3-6',
    description:
      'We pair every land story with a caretaker collective and begin co-building a living blueprint.',
    landowners:
      'Receive planting schema, capital plans, and workflow playlists grounded in long-term studies.',
    caretakers:
      'Lead diagnostic walks, finalize species mixes, and scope monitoring setups.',
    visitors:
      'Preview habitat chapters, reserve immersive visits, and understand how contributions are deployed.',
  },
  {
    title: 'Implement & Monitor',
    period: 'Months 2-12',
    description:
      'Transformation sprints bring broadleaf mosaics, shelter belts, and multi-story habitats to life.',
    landowners:
      'Activate caretaker playbooks—plant, mulch, protect saplings, and stage areas for visiting paths.',
    caretakers:
      'Coach local crews, document canopy gains, and create resilience dashboards.',
    visitors:
      'Arrive on-site, join guided walks, and witness biodiversity responses firsthand.',
  },
  {
    title: 'Sustain & Celebrate',
    period: 'Year 1 onwards',
    description:
      'Visitor funding, adaptive management, and storytelling keep habitats vibrant.',
    landowners:
      'Host community days, reinvest patron funds, and celebrate every new species logged.',
    caretakers:
      'Iterate on care regimes, mentor next-gen guardians, and publish learnings back to the network.',
    visitors:
      'Commit to recurring patronage, share discoveries, and invite more travelers into the canopy.',
  },
];

export const metadata: Metadata = {
  title: 'Roadmap | Bird Oasis',
  description:
    'Follow the Bird Oasis roadmap for landowners, caretakers, and visitors to co-create thriving bird habitats.',
};

export default function RoadmapPage() {
  return (
    <main className="min-h-screen bg-bg pb-28 text-slate-900">
      <section className="relative pt-28 pb-16">
        <div className="absolute inset-0 overflow-hidden">
          <div className="hero-shape hero-shape--warm opacity-40" />
          <div className="hero-shape hero-shape--cool opacity-40" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="hero-grid bg-white/85">
            <div className="space-y-6">
              <span className="floating-pill bg-white/70 text-[#1B5E20]">Network roadmap</span>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight text-slate-900 font-[var(--font-display)]">
                Welcome to Bird Oasis. Here is how every role brings new sanctuaries to life.
              </h1>
              <p className="text-lg text-slate-600 max-w-3xl">
                At Bird Oasis, landowners, caretakers, and visitors co-create resilient habitats. Follow the guided roadmap to see how plots evolve from intent to flourishing bird forests—with animations of care, funding, and learning loops at every stop.
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                {heroHighlights.map((item) => (
                  <div
                    key={item.label}
                    className="section-shell bg-white/80 border-white/60 text-left transition duration-500 hover:-translate-y-1 hover:shadow-2xl"
                  >
                    <p className="text-xs uppercase tracking-[0.3em] text-[#1B5E20]/70 mb-2">{item.label}</p>
                    <p className="text-3xl font-semibold text-[#1B5E20] mb-1">{item.value}</p>
                    <p className="text-sm text-slate-600">{item.detail}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/"
                  className="px-8 py-4 rounded-full bg-gradient-to-r from-[#1B5E20] to-[#43A047] text-white font-semibold shadow-lg shadow-emerald-200/40 transition hover:-translate-y-0.5"
                >
                  Start matching land and caretakers
                </Link>
                <StartGuideButton
                  className="px-8 py-4 rounded-full border border-[#1B5E20]/30 text-[#1B5E20] font-semibold bg-white/80 hover:shadow-lg transition"
                  label="Talk to a habitat guide"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-4">
          <p className="floating-pill mx-auto bg-white/70">Role-wise journeys</p>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Three pathways, one shared canopy</h2>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            Every participant travels through a choreographed sequence—aligning goals, executing workflows, and sustaining biodiversity. Hover or tap the cards to watch each step illuminate.
          </p>
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          {roleJourneys.map((journey) => (
            <div
              key={journey.role}
              className="section-shell bg-white/80 border-white/60 relative overflow-hidden transition duration-500 hover:-translate-y-2 group"
            >
              <div
                className="absolute inset-x-0 top-0 h-1 opacity-75"
                style={{
                  backgroundImage: `linear-gradient(90deg, var(--stripe, #1B5E20), rgba(255,255,255,0))`,
                  maskImage: 'linear-gradient(90deg, rgba(0,0,0,0.1), rgba(0,0,0,1))',
                }}
              />
              <div className="space-y-4">
                <div className={`inline-flex items-center gap-2 px-4 py-1 rounded-full bg-gradient-to-r ${journey.accent} text-white text-xs font-semibold shadow-md`}>
                  <span>✺</span>
                  {journey.role}
                </div>
                <h3 className="text-2xl font-semibold text-slate-900">{journey.tagline}</h3>
                <p className="text-sm text-slate-600">{journey.blurb}</p>
              </div>
              <ol className="mt-6 space-y-4">
                {journey.steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="p-4 rounded-2xl border border-[#1B5E20]/15 bg-white/85 backdrop-blur-sm transition duration-500 hover:border-[#1B5E20]/40 hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#1B5E20]/70 mb-2">
                      <span>Step {index + 1}</span>
                      <span className="font-semibold">{journey.role}</span>
                    </div>
                    <p className="font-semibold text-slate-900">{step.title}</p>
                    <p className="text-sm text-slate-600 mt-1">{step.copy}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="section-shell bg-white/90">
          <div className="text-center space-y-3 mb-10">
            <p className="floating-pill mx-auto bg-white/70">Milestones</p>
            <h2 className="text-3xl font-bold">How journeys braid together</h2>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">
              Landowners, caretakers, and visitors move through synchronized chapters. Follow the timeline to see how intent becomes canopy cover.
            </p>
          </div>
          <div className="space-y-8">
            {timelinePhases.map((phase, index) => (
              <div
                key={phase.title}
                className="relative bg-white/80 rounded-3xl border border-[#1B5E20]/10 p-6 md:p-8 overflow-hidden group"
              >
                <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#A5D6A7] to-[#1B5E20] opacity-60" />
                <div className="ml-6 md:ml-8 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs uppercase tracking-[0.3em] text-[#1B5E20]/70">Phase {index + 1}</span>
                    <span className="px-3 py-1 rounded-full border border-[#1B5E20]/20 text-xs font-semibold text-[#1B5E20] bg-white/70">
                      {phase.period}
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-slate-900">{phase.title}</h3>
                  <p className="text-sm text-slate-600">{phase.description}</p>
                  <div className="grid gap-4 md:grid-cols-3 mt-6">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-white to-green-50 border border-[#1B5E20]/10">
                      <p className="text-xs uppercase tracking-[0.3em] text-[#1B5E20]/70 mb-2">Landowners</p>
                      <p className="text-sm text-slate-700">{phase.landowners}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-white to-emerald-50 border border-[#1B5E20]/10">
                      <p className="text-xs uppercase tracking-[0.3em] text-[#1B5E20]/70 mb-2">Caretakers</p>
                      <p className="text-sm text-slate-700">{phase.caretakers}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-white to-lime-50 border border-[#1B5E20]/10">
                      <p className="text-xs uppercase tracking-[0.3em] text-[#1B5E20]/70 mb-2">Visitors</p>
                      <p className="text-sm text-slate-700">{phase.visitors}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="section-shell bg-white/95 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/40 to-green-50 opacity-70" />
          <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <p className="floating-pill w-fit bg-white/80">Bringing it all together</p>
              <h2 className="text-3xl font-semibold text-slate-900">Network impact loop</h2>
              <p className="text-slate-600">
                Every participant plays a role in building a constellation of bird-friendly forests. Landowners provide space, caretakers bring ecological craft, and visitors sustain growth with presence and patronage. Together, they create a better world filled with birdsong.
              </p>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="text-lg">🌱</span>
                  Landowners unlock land value through rewilding and transparent funding streams.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">🛠️</span>
                  Caretakers translate research-backed workflows into on-ground action and learning.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">🕊️</span>
                  Visitors fuel maintenance, monitor progress, and become long-term patrons.
                </li>
              </ul>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/"
                  className="px-6 py-3 rounded-full bg-[#1B5E20] text-white font-semibold hover:-translate-y-0.5 transition"
                >
                  Return to live map
                </Link>
                <Link
                  href="/bird-oasis-admin"
                  className="px-6 py-3 rounded-full border border-[#1B5E20]/30 text-[#1B5E20] font-semibold hover:border-[#1B5E20]/60 transition"
                >
                  Become a habitat lead
                </Link>
              </div>
            </div>
            <div className="grid gap-4">
              {["Baseline diagnostics","Habitat workflows","Immersive visits","Long-term patronage"].map((item, index) => (
                <div
                  key={item}
                  className="p-5 rounded-3xl border border-dashed border-[#1B5E20]/30 bg-white/80 flex items-center justify-between hover:-translate-y-1 transition duration-500"
                >
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-[#1B5E20]/70 mb-1">Loop {index + 1}</p>
                    <p className="text-lg font-semibold text-slate-900">{item}</p>
                  </div>
                  <span className="text-2xl">➜</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
