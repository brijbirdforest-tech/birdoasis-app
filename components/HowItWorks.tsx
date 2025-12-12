export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      pulse: 'Intake',
      title: 'Share your intent',
      description: 'Pick your role, geo-preferences, and desired impact in a guided 60-second flow. We quietly prep legal + ecological readiness in the background.',
      signals: ['Human concierge within 24h', 'Land + policy homework started', 'Baseline ecology kit queued'],
    },
    {
      number: '02',
      pulse: 'Co-design',
      title: 'Match & co-design',
      description: 'We stitch land providers, guardians, seekers, and botanists into a living design sprint with budget clarity and visiting rights.',
      signals: ['Shared spatial whiteboard', 'Botanical palette + rituals', 'Transparent cost + care ledger'],
    },
    {
      number: '03',
      pulse: 'Steward',
      title: 'Track the forest',
      description: 'Monitor canopy, soil, and bird data on the interactive map. Guardians log rituals; seekers stay involved on-site or remotely.',
      signals: ['Map + sensor dashboard', 'Seasonal guardian stories', 'Impact proof ready for allies'],
    },
  ];

  return (
    <section id="how-it-works" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/70 via-transparent to-white" />
        <div className="absolute -left-16 top-10 h-64 w-64 rounded-full bg-[#a5d6a7] opacity-60 blur-3xl" aria-hidden />
        <div className="absolute right-0 bottom-0 h-72 w-72 rounded-full bg-[#1b5e20] opacity-30 blur-3xl" aria-hidden />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4">
          <p className="floating-pill mx-auto">Process</p>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">How your habitat comes alive</h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Three engineered rituals keep every regeneration project intimate, transparent, and on-tempo with the land.
          </p>
        </div>

        <div className="relative mt-16">
          <div className="hidden lg:block absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-[#1b5e20]/20 to-transparent" aria-hidden />
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.title}
                className="relative section-shell bg-white/90 pt-14 pb-10 px-6 sm:px-8 shadow-[0_30px_70px_-40px_rgba(15,61,32,0.8)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_35px_80px_-35px_rgba(15,61,32,0.65)] pb-6"
              >
                <div className="absolute -top-6 left-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0f3d20] to-[#2e7d32] text-white text-lg font-semibold grid place-items-center shadow-xl">
                    {step.number}
                  </div>
                  <span className="text-xs uppercase tracking-[0.35em] text-[#1b5e20]/70">{step.pulse}</span>
                </div>

                <div className="space-y-5">
                  <h3 className="text-2xl font-semibold text-slate-900 leading-tight">{step.title}</h3>
                  <p className="text-slate-600">{step.description}</p>
                  <ul className="space-y-3 text-sm text-slate-600">
                    {step.signals.map((signal) => (
                      <li key={signal} className="flex items-start gap-3">
                        <span className="mt-1 h-2 w-2 rounded-full bg-[#1b5e20] shadow-[0_0_8px_rgba(27,94,32,0.4)]" />
                        <span>{signal}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
