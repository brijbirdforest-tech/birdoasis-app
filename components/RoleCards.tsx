'use client';

interface RoleCardProps {
  title: string;
  description: string;
  bullets: string[];
  buttonText: string;
  onClick: () => void;
}

function RoleCard({ title, description, bullets, buttonText, onClick }: RoleCardProps) {
  return (
    <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
      <h3 className="text-2xl font-bold text-gray-800 mb-3">{title}</h3>
      <p className="text-gray-600 mb-6">{description}</p>
      <ul className="space-y-3 mb-6">
        {bullets.map((bullet, index) => (
          <li key={index} className="flex items-start">
            <span className="text-[#2E7D32] mr-2 mt-1">✓</span>
            <span className="text-gray-700">{bullet}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={onClick}
        className="w-full px-6 py-3 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors font-medium"
      >
        {buttonText}
      </button>
    </div>
  );
}

interface RoleCardsProps {
  onLandOwnerClick: () => void;
  onCaretakerClick: () => void;
  onLandSeekerClick: () => void;
}

export default function RoleCards({ onLandOwnerClick, onCaretakerClick, onLandSeekerClick }: RoleCardsProps) {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Choose Your Role
          </h2>
          <p className="text-xl text-gray-600">
            Join the Bird Forest community in one of three ways
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <RoleCard
            title="Land Providers"
            description="Turn your land into a thriving bird habitat"
            bullets={[
              "Monetize idle land sustainably",
              "Expert caretakers handle everything",
              "Track progress with transparent updates"
            ]}
            buttonText="List Your Land"
            onClick={onLandOwnerClick}
          />

          <RoleCard
            title="Forest Guardians"
            description="Care for a living forest in your area"
            bullets={[
              "Volunteer to nurture bird habitats",
              "Get matched by location and availability",
              "Receive monthly progress updates"
            ]}
            buttonText="Become a Guardian"
            onClick={onCaretakerClick}
          />

          <RoleCard
            title="Nature Seekers"
            description="Live next to a bird forest"
            bullets={[
              "Find eco-plots near bird forests",
              "Verified local partners",
              "Get early access to new locations"
            ]}
            buttonText="Find Land Near Forests"
            onClick={onLandSeekerClick}
          />
        </div>
      </div>
    </section>
  );
}
