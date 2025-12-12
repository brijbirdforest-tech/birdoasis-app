'use client';

import { FormEvent, useEffect, useState } from 'react';
import { getLocations } from '@/lib/mockDB';
import ImpactCounters from '@/components/ImpactCounters';
import RoleCards from '@/components/RoleCards';
import HowItWorks from '@/components/HowItWorks';
import FormModal from '@/components/FormModal';
import MapComponent from '@/components/MapComponent';
import SplineBackground from '@/components/SplineBackground';
import { createEmailSubscriber, isSupabaseConfigured } from '@/lib/supabase';

export default function Home() {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'landowner' | 'caretaker' | 'seeker' | 'selector' | null;
  }>({ isOpen: false, type: null });

  const [locations, setLocations] = useState<any[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [isSavingSubscriber, setIsSavingSubscriber] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const heroHighlights = [
    {
      label: 'Habitats Funded',
      value: '12+',
      detail: 'Verified rewilding proposals with community monitoring',
    },
    {
      label: 'Sq m Restored',
      value: '54,700',
      detail: 'Land under regeneration with mixed canopy cover',
    },
    {
      label: 'Local Guardians',
      value: '86',
      detail: 'Skilled volunteers nurturing plots every week',
    },
  ];

  const trustBadges = [
    'Soil-tested plots',
    'Transparent funding',
    'Guided caretakers',
  ];

  const faqs = [
    {
      question: 'How does Bird Oasis verify restoration-ready land?',
      answer:
        'Every plot passes soil diagnostics, hydrology checks, and biodiversity baseline surveys so only ecologically viable habitat corridors enter the Bird Oasis pipeline.',
    },
    {
      question: 'Can my company co-fund microforests or volunteer on-site?',
      answer:
        'Yes. Corporate partners can pledge flexible funding, run employee volunteering sprints, or adopt specific hectares with quarterly regeneration reports and carbon-smart planting plans.',
    },
    {
      question: 'What support do forest guardians receive?',
      answer:
        'Local guardians access regenerative agriculture training, stipends, native plant inventories, and remote agronomy support so every habitat reaches canopy maturity faster.',
    },
    {
      question: 'Where can nature seekers settle near thriving habitats?',
      answer:
        'We maintain a curated map of livable eco-hamlets beside restored plots in Coorg, Konkan, Northeast India, and upcoming river basins so families can relocate with confidence.',
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const loadLocations = async () => {
    if (!mapLoaded) {
      const data = await getLocations();
      setLocations(data);
      setMapLoaded(true);
    }
  };

  const scrollToMap = () => {
    loadLocations();
    const mapSection = document.getElementById('map');
    mapSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const openModal = (type: 'landowner' | 'caretaker' | 'seeker' | 'selector') => {
    setModalState({ isOpen: true, type });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, type: null });
  };

  const handleRoleSelect = (role: 'landowner' | 'caretaker' | 'seeker') => {
    setModalState({ isOpen: true, type: role });
  };

  const handleProposeLand = (city: string) => {
    openModal('landowner');
  };

  const handleBecomeCaretaker = (city: string) => {
    openModal('caretaker');
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailStatus(null);

    if (!subscriberEmail.trim()) {
      setEmailStatus({ type: 'error', message: 'Please add an email address first.' });
      return;
    }

    if (!isSupabaseConfigured) {
      setEmailStatus({ type: 'error', message: 'Connect Supabase credentials to store sign-ups.' });
      return;
    }

    setIsSavingSubscriber(true);
    try {
      const { error } = await createEmailSubscriber(subscriberEmail.trim().toLowerCase());

      if (error) {
        throw error;
      }

      setSubscriberEmail('');
      setEmailStatus({ type: 'success', message: 'You are in! Watch for the next bird note.' });
    } catch (error) {
      console.error('Email signup failed', error);
      setEmailStatus({ type: 'error', message: 'Could not save that email. Please try again shortly.' });
    } finally {
      setIsSavingSubscriber(false);
    }
  };

  useEffect(() => {
    const handleOpenStart = () => openModal('selector');
    window.addEventListener('open-start-modal', handleOpenStart);
    return () => window.removeEventListener('open-start-modal', handleOpenStart);
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <SplineBackground />
        <div className="hero-shape hero-shape--warm" />
        <div className="hero-shape hero-shape--cool" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="hero-grid">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] items-start">
              <div className="space-y-8">
                <div className="floating-pill w-fit text-[#1B5E20] bg-white/80">
                  <span className="text-lg">🕊️</span>
                  Birds co-designing new forests
                </div>
                <div className="space-y-6">
                  <p className="corner-badge uppercase tracking-[0.35em] text-xs text-[#1B5E20]/70">Regenerate • Reconnect • Rehome</p>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-slate-800 font-[var(--font-display)]">
                    Restore Habitats, Welcome Rare Birdlife, And Live Beside Thriving Microforests.
                  </h1>
                  <p className="text-lg sm:text-xl text-slate-600 max-w-2xl">
                    Bird Oasis pairs land providers, forest guardians, and nature seekers to rewild degraded land with guided experts, transparent funding, and live project tracking.
                  </p>
                </div>

                <div className="split-cta">
                  <button
                    onClick={() => openModal('selector')}
                    className="px-8 py-4 bg-gradient-to-r from-[#1B5E20] to-[#43A047] text-white font-semibold shadow-lg shadow-emerald-300/30 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Get matched in 60 seconds →
                  </button>
                  <button
                    onClick={scrollToMap}
                    className="px-8 py-4 bg-white/80 border border-[#1B5E20]/20 text-[#1B5E20] font-semibold hover:bg-white transition-colors"
                  >
                    Explore live habitats
                  </button>
                </div>

                <div className="tile-grid">
                  {heroHighlights.map((item) => (
                    <div key={item.label} className="tile-grid__item">
                      <p className="text-sm uppercase text-[#1B5E20]/70 tracking-[0.2em] mb-2">
                        {item.label}
                      </p>
                      <p className="text-3xl font-semibold text-[#1B5E20] mb-1">
                        {item.value}
                      </p>
                      <p className="text-sm text-slate-600">{item.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  {trustBadges.map((badge) => (
                    <span key={badge} className="floating-pill bg-white/70 text-slate-600 border-[#1B5E20]/15">
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              <div className="section-shell bg-white/90 backdrop-blur-sm flex flex-col gap-6">
                <div>
                  <p className="text-sm text-slate-500 uppercase tracking-[0.2em]">Live pipeline</p>
                  <p className="text-3xl font-semibold text-[#1B5E20]">Bird Oasis Network</p>
                  <p className="text-sm text-slate-500 mt-1">Hover to preview and tap to act</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={loadLocations}
                    className="col-span-2 rounded-2xl border border-[#1B5E20]/20 p-6 text-left hover:border-[#1B5E20]/40 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <p className="text-sm text-slate-500 mb-1">Interactive Map</p>
                    <p className="text-2xl font-semibold text-[#1B5E20] flex items-center gap-2">
                      Launch Map
                      <span aria-hidden className="text-lg">↗</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Loads markers + guardian calls</p>
                  </button>
                  <div className="rounded-2xl border border-[#1B5E20]/15 p-4">
                    <p className="text-sm text-slate-500">New proposals</p>
                    <p className="text-2xl font-semibold text-[#1B5E20]">3</p>
                    <p className="text-xs text-slate-500">Northeast, Konkan belt</p>
                  </div>
                  <div className="rounded-2xl border border-[#1B5E20]/15 p-4">
                    <p className="text-sm text-slate-500">Caretaker slots</p>
                    <p className="text-2xl font-semibold text-[#1B5E20]">14</p>
                    <p className="text-xs text-slate-500">Updated daily</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-[#1B5E20]/30 p-4 text-sm text-slate-600">
                  "Bird Oasis makes it effortless to adopt a plot and see it flourish" — Shreya, Pune
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Counters */}
      <ImpactCounters />

      {/* Interactive Map */}
      <section id="map" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-3 max-w-3xl mx-auto">
            <p className="floating-pill mx-auto bg-white/70">Live rewilding feed</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
              Bird Oasis across India
            </h2>
            <p className="text-lg text-slate-600">
              Tap markers to fund, volunteer, or settle near a developing habitat. Each stage shows the canopy cover and guardian needs.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] items-start">
            <div className="bg-white/90 section-shell p-0 border-0">
            {mapLoaded ? (
              <MapComponent
                locations={locations}
                apiKey={apiKey}
                onProposeLand={handleProposeLand}
                onBecomeCaretaker={handleBecomeCaretaker}
              />
            ) : (
              <button
                onClick={loadLocations}
                  className="w-full h-[600px] rounded-3xl border border-dashed border-[#1B5E20]/40 bg-gradient-to-br from-white to-green-50 flex items-center justify-center hover:border-[#1B5E20] transition-colors"
              >
                <div className="text-center">
                    <div className="text-5xl mb-4">🗺️</div>
                    <p className="text-xl font-semibold text-[#1B5E20]">Activate interactive map</p>
                    <p className="text-sm text-slate-500 mt-2">See 3 states of progress + next actions</p>
                </div>
              </button>
            )}
          </div>
            <div className="section-shell bg-white/80 space-y-6">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[#1B5E20]/70 mb-2">Legend</p>
                <div className="space-y-4">
                  {[{
                    label: 'Proposed',
                    color: '#9E9E9E',
                    copy: 'Feasibility done, awaiting stewardship & funding',
                  }, {
                    label: 'In Progress',
                    color: '#F9A825',
                    copy: 'Planting underway with local guardians',
                  }, {
                    label: 'Developed',
                    color: '#2E7D32',
                    copy: 'Established canopy with biodiversity monitoring',
                  }].map((item) => (
                    <div key={item.label} className="flex items-start gap-3">
                      <span className="mt-1 inline-block w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <div>
                        <p className="font-semibold text-slate-800">{item.label}</p>
                        <p className="text-sm text-slate-500">{item.copy}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#1B5E20]/15 p-4 bg-white/70">
                <p className="text-sm text-slate-500 mb-1">Need a location match?</p>
                <button
                  onClick={() => openModal('selector')}
                  className="w-full px-5 py-3 rounded-xl bg-gradient-to-r from-[#1B5E20] to-[#388E3C] text-white font-semibold hover:shadow-lg hover:-translate-y-0.5 transition"
                >
                  Share your intent →
                </button>
              </div>

              <div className="rounded-2xl border border-dashed border-[#1B5E20]/30 p-5 space-y-2">
                <p className="text-sm text-slate-500">Next verification drives</p>
                <p className="text-lg font-semibold text-slate-800">Satara • Guwahati • Udaipur</p>
                <p className="text-xs text-slate-500">Join as field volunteer or remote advisor.</p>
              </div>
            </div>
          </div>

          {/* Location Grid */}
          {mapLoaded && locations.length > 0 && (
            <div className="mt-12 section-shell bg-white/95">
              <div className="flex flex-col gap-2 mb-8 text-center">
                <p className="floating-pill mx-auto">Locations updated weekly</p>
                <h3 className="text-2xl font-bold text-slate-900">All locations</h3>
                <p className="text-sm text-slate-500">Click to pledge land, volunteer, or request visits.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {locations.map((location) => (
                  <div
                    key={location.id}
                    className="p-5 rounded-2xl border border-[#1B5E20]/15 hover:border-[#1B5E20]/40 hover:-translate-y-0.5 transition-all duration-300 bg-white/90"
                  >
                    <h4 className="font-semibold text-xl text-slate-900 mb-1">
                      {location.name}
                    </h4>
                    <p className="text-sm text-slate-500 mb-2">{location.city}</p>
                    <p className="text-sm text-slate-600 mb-4">{location.description}</p>
                    <div className="flex justify-between items-center mb-4">
                      <span
                        className="inline-block px-2 py-1 text-xs text-white rounded font-medium"
                        style={{
                          backgroundColor:
                            location.category === 'Proposed'
                              ? '#9E9E9E'
                              : location.category === 'In Progress'
                              ? '#F9A825'
                              : '#2E7D32',
                        }}
                      >
                        {location.category}
                      </span>
                      <span className="text-xs text-slate-500">
                        {location.size_sqm.toLocaleString('en-IN')} sq m
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                      <button
                        onClick={() => handleProposeLand(location.city)}
                        className="px-3 py-2 rounded-lg border border-[#1B5E20]/30 text-[#1B5E20] font-semibold hover:bg-green-50 transition"
                      >
                        Fund plot
                      </button>
                      <button
                        onClick={() => handleBecomeCaretaker(location.city)}
                        className="px-3 py-2 rounded-lg border border-dashed border-[#1B5E20]/30 text-slate-600 hover:border-[#1B5E20]/60 transition"
                      >
                        Caretake
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Role Cards */}
      <RoleCards
        onLandOwnerClick={() => openModal('landowner')}
        onCaretakerClick={() => openModal('caretaker')}
        onLandSeekerClick={() => openModal('seeker')}
      />

      {/* How It Works */}
      <HowItWorks />

      {/* Social Proof Teaser */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="section-shell bg-white/80">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4">
                <p className="floating-pill">Community Voices</p>
                <h2 className="text-3xl font-bold text-slate-900">People rewilding together</h2>
                <p className="text-slate-600">
                  Stories from local panchayats, birding clubs, and families who now wake up to hornbills outside their windows. Long-form interviews and data-backed case studies launch next month.
                </p>
              </div>
              <div className="grid gap-4">
                {[{
                  quote: '“Our idle guava farm now hosts 18 species within a season. The guardianship program keeps us accountable.”',
                  author: 'Vijay & Ritu, Coorg',
                }, {
                  quote: '“As a design studio, we sponsor half an acre and take clients bird-watching there. Transparency is unmatched.”',
                  author: 'Studio Shunya, Mumbai',
                }].map((story) => (
                  <div key={story.author} className="p-6 rounded-2xl border border-[#1B5E20]/15 bg-white/70">
                    <p className="text-lg text-slate-800 mb-3">{story.quote}</p>
                    <p className="text-sm text-slate-500">{story.author}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEO FAQ */}
      <section className="py-20 bg-white/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <p className="floating-pill mx-auto bg-white text-[#1B5E20]">Questions from the field</p>
            <h2 className="text-3xl font-bold text-slate-900">Habitat restoration FAQ</h2>
            <p className="text-slate-600">
              Clarity for land providers, forest guardians, and families exploring regenerative living near bird corridors.
            </p>
          </div>
          <div className="mt-12 grid gap-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-3xl border border-[#1B5E20]/20 bg-white/80 p-6 transition hover:border-[#1B5E20]/40"
              >
                <summary className="flex cursor-pointer items-center justify-between text-left text-lg font-semibold text-slate-900">
                  {faq.question}
                  <span aria-hidden className="text-2xl text-[#1B5E20] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F1F16] text-white pt-16 pb-10 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_1fr]">
            <div className="space-y-4">
              <p className="floating-pill bg-white/10 text-white/80 border-white/10">Bird Oasis</p>
              <p className="text-3xl font-semibold">Habitats that invite birds first, humans next.</p>
              <p className="text-white/70 max-w-xl">
                We steward land transitions with transparent data, indigenous plant palettes, and communities who pledge to listen to seasonal bird patterns.
              </p>
            </div>
            <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
              <p className="text-sm uppercase tracking-[0.3em] text-white/60">Early updates</p>
              <p className="text-lg font-semibold mt-2">Monthly bird notes + launch invites</p>
              <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4" aria-busy={isSavingSubscriber}>
                <fieldset className="space-y-3">
                  <legend className="text-xs uppercase tracking-[0.3em] text-white/50">Stay in the wingbeat</legend>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1 group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 group-focus-within:text-white">✉️</span>
                      <input
                        id="newsletter-email"
                        type="email"
                        value={subscriberEmail}
                        onChange={(event) => setSubscriberEmail(event.target.value)}
                        placeholder="name@email.com"
                        aria-describedby="newsletter-helper"
                        className="flex-1 pl-11 pr-4 py-3 rounded-2xl bg-white/10 border border-white/30 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/80"
                        required
                      />
                      {isSavingSubscriber && (
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white/80 border-t-transparent animate-spin"></span>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingSubscriber}
                      className="px-6 py-3 rounded-2xl bg-white text-[#0F1F16] font-semibold hover:bg-slate-100 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isSavingSubscriber ? 'Saving…' : (
                        <>
                          Subscribe
                          <span aria-hidden className="text-lg">→</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p id="newsletter-helper" className="text-xs text-white/60 flex items-center gap-2">
                    <span>🕊️</span>
                    One monthly dispatch + urgent habitat calls (no spam).
                  </p>
                </fieldset>
                <label className="text-xs text-white/60 flex items-center gap-2">
                  <input type="checkbox" className="accent-[#1B5E20]" required />
                  I agree to receive ecological dispatches.
                </label>
                {emailStatus && (
                  <p
                    id="newsletter-status"
                    role="status"
                    aria-live="polite"
                    className={`text-xs flex items-center gap-2 ${emailStatus.type === 'success' ? 'text-emerald-200' : 'text-rose-200'}`}
                  >
                    <span aria-hidden>{emailStatus.type === 'success' ? '✅' : '⚠️'}</span>
                    {emailStatus.message}
                  </p>
                )}
                {/* <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-white/70 flex items-center gap-3">
                  <span className="text-lg">📅</span>
                  Next digest ships on the first Friday of every month.
                </div> */}
              </form>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between gap-4 text-sm text-white/60">
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition">Privacy</a>
              <a href="#" className="hover:text-white transition">Terms</a>
              <a href="#" className="hover:text-white transition">Contact</a>
            </div>
            <p>© 2025 Bird Oasis. Designed for regenerative futures.</p>
          </div>
        </div>
      </footer>

      {/* Form Modal */}
      <FormModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        formType={modalState.type}
        onSelectRole={handleRoleSelect}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}
