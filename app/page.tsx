'use client';

import { useState } from 'react';
import { getLocations } from '@/lib/mockDB';
import Header from '@/components/Header';
import ImpactCounters from '@/components/ImpactCounters';
import RoleCards from '@/components/RoleCards';
import HowItWorks from '@/components/HowItWorks';
import FormModal from '@/components/FormModal';
import MapComponent from '@/components/MapComponent';
import SplineBackground from '@/components/SplineBackground';

export default function Home() {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'landowner' | 'caretaker' | 'seeker' | 'selector' | null;
  }>({ isOpen: false, type: null });

  const [locations, setLocations] = useState<any[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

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

  return (
    <div className="min-h-screen bg-white">
      <Header onStartClick={() => openModal('selector')} />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 bg-gradient-to-br from-green-50 to-white overflow-hidden">
        {/* Spline 3D Background */}
        <SplineBackground />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-800 mb-6 leading-tight">
              Access Your Bird Forest Without Owning the Land
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8">
              Fund, care for, or live next to a thriving bird habitat—without needing to own land.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={scrollToMap}
                className="px-8 py-4 border-2 border-[#2E7D32] text-[#2E7D32] rounded-lg hover:bg-green-50 transition-colors font-medium text-lg"
              >
                See Bird Forests Near You
              </button>
              <button
                onClick={() => openModal('selector')}
                className="px-8 py-4 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors font-medium text-lg"
              >
                Start in 60 Seconds
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Counters */}
      <ImpactCounters />

      {/* Interactive Map */}
      <section id="map" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Bird Forests Across India
            </h2>
            <p className="text-xl text-gray-600 mb-6">
              Click on markers to learn more and take action
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#9E9E9E]"></div>
                <span className="text-sm text-gray-600">Proposed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#F9A825]"></div>
                <span className="text-sm text-gray-600">In Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-[#2E7D32]"></div>
                <span className="text-sm text-gray-600">Developed</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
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
                className="w-full h-[600px] bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <div className="text-center">
                  <div className="text-4xl mb-4">🗺️</div>
                  <p className="text-lg font-medium text-gray-700">Click to Load Map</p>
                  <p className="text-sm text-gray-500 mt-2">View bird forests across India</p>
                </div>
              </button>
            )}
          </div>

          {/* Location Grid */}
          {mapLoaded && locations.length > 0 && (
            <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">All Locations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {locations.map((location) => (
                  <div
                    key={location.id}
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <h4 className="font-semibold text-lg text-gray-800 mb-1">
                      {location.name}
                    </h4>
                    <p className="text-sm text-gray-600 mb-2">{location.city}</p>
                    <p className="text-sm text-gray-600 mb-3">{location.description}</p>
                    <div className="flex justify-between items-center mb-3">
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
                      <span className="text-xs text-gray-500">
                        {location.size_sqm.toLocaleString('en-IN')} sq m
                      </span>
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
      <section className="py-16 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-8">Community Voices</h2>
          <p className="text-gray-600 mb-4">More stories coming soon...</p>
          <p className="text-sm text-gray-500">Supported by local communities</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold text-[#2E7D32] mb-4">Bird Forest</h3>
              <p className="text-gray-400 mb-4">
                Built to help birds design our forests—together.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Get Early Updates</h4>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent text-white"
                />
                <button className="px-6 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors font-medium">
                  Subscribe
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                <input type="checkbox" className="mr-2" />
                I agree to the Terms & Privacy Policy
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <div className="flex gap-6 mb-4 md:mb-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Privacy
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Terms
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Contact
              </a>
            </div>
            <p className="text-gray-500 text-sm">© 2025 Bird Forest. All rights reserved.</p>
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
    </div>
  );
}
