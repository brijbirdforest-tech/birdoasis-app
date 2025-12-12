'use client';

interface RoleCardsProps {
  onLandOwnerClick: () => void;
  onCaretakerClick: () => void;
  onLandSeekerClick: () => void;
}

export default function RoleCards({ onLandOwnerClick, onCaretakerClick, onLandSeekerClick }: RoleCardsProps) {
  const cards = [
    {
      icon: '🌾',
      title: 'Land Providers',
      description: 'Transform idle or inherited land into complex microforests with co-investors and science-backed planting plans.',
      bullets: [
        'Guaranteed on-ground audit + carbon notes',
        'Revenue share or cultural easements',
        'Dedicated guardian and biodiversity log',
      ],
      buttonText: 'List your land',
      onClick: onLandOwnerClick,
    },
    {
      icon: '🪴',
      title: 'Forest Guardians',
      description: 'Hands-on caretakers, horticulturists, and birding clubs nurture each phase with training and stipends.',
      bullets: [
        'Match within 25 km radius',
        'Toolkits + native species briefs',
        'Transparent time tracking',
      ],
      buttonText: 'Become a guardian',
      onClick: onCaretakerClick,
    },
    {
      icon: '🏡',
      title: 'Nature Seekers',
      description: 'Live beside curated habitat corridors with mindful building guidelines and bird-safe lighting.',
      bullets: [
        'Reserve eco-plots early',
        'Verified local partners + legal team',
        'Seasonal experiences & learning',
      ],
      buttonText: 'Find a habitat',
      onClick: onLandSeekerClick,
    },
  ];

  return (
    <section id="roles" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14 space-y-3">
          <p className="floating-pill mx-auto">Choose your role</p>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
            Every Bird Oasis needs three kinds of allies
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Whether you offer land, time, or proximity, we coordinate transparent agreements and guided rituals for rewilding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map(({ icon, title, description, bullets, buttonText, onClick }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-3xl border border-[#1B5E20]/20 bg-white/80 p-8 shadow-[0_20px_45px_rgba(15,79,45,0.08)] hover:-translate-y-1 transition duration-300"
            >
              <div className="absolute inset-x-6 top-0 h-20 bg-gradient-to-b from-[#1B5E20]/8 to-transparent blur-3xl" />
              <div className="relative">
                <div className="text-4xl mb-6">{icon}</div>
                <h3 className="text-2xl font-semibold text-slate-900 mb-3">{title}</h3>
                <p className="text-slate-600 mb-6">{description}</p>
                <ul className="space-y-3 mb-6">
                  {bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3 text-sm text-slate-600">
                      <span className="text-[#1B5E20] mt-0.5">✺</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={onClick}
                  className="w-full px-6 py-3 rounded-2xl bg-gradient-to-r from-[#1B5E20] to-[#43A047] text-white font-semibold hover:shadow-lg hover:-translate-y-0.5 transition"
                >
                  {buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
