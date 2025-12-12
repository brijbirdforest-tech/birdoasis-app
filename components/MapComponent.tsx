'use client';

import { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { LocationMarker } from '@/lib/mockDB';

interface MapComponentProps {
  locations: LocationMarker[];
  apiKey?: string;
  onProposeLand?: (city: string) => void;
  onBecomeCaretaker?: (city: string) => void;
}

export default function MapComponent({ locations, apiKey = '', onProposeLand, onBecomeCaretaker }: MapComponentProps) {
  const [selectedLocation, setSelectedLocation] = useState<LocationMarker | null>(null);

  // Default center (India - centered around central India)
  const defaultCenter = { lat: 20.5937, lng: 78.9629 };

  // If no API key is provided, show a message
  if (!apiKey) {
    return (
      <div className="w-full h-[600px] bg-gray-100 rounded-lg flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <h3 className="text-xl font-bold text-gray-800 mb-2">Google Maps API Key Required</h3>
          <p className="text-gray-600 mb-4">
            To use Google Maps, you need to add your API key to the environment variables.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4 text-left">
            <p className="text-sm text-gray-700 mb-2">Create a <code className="bg-gray-200 px-1 rounded">.env.local</code> file and add:</p>
            <code className="text-xs bg-gray-800 text-green-400 p-2 rounded block">
              NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
            </code>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Get your API key from{' '}
            <a
              href="https://developers.google.com/maps/documentation/javascript/get-api-key"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Google Cloud Console
            </a>
          </p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Proposed':
        return '#9E9E9E';
      case 'In Progress':
        return '#F9A825';
      case 'Developed':
        return '#2E7D32';
      default:
        return '#9E9E9E';
    }
  };

  return (
    <div className="w-full h-[600px] rounded-lg overflow-hidden shadow-lg">
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={defaultCenter}
          defaultZoom={5}
          mapId="bird-forest-map"
          gestureHandling="greedy"
          disableDefaultUI={false}
        >
          {locations.map((location) => (
            <AdvancedMarker
              key={location.id}
              position={{ lat: location.latitude, lng: location.longitude }}
              onClick={() => setSelectedLocation(location)}
            />
          ))}

          {selectedLocation && (
            <InfoWindow
              position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }}
              onCloseClick={() => setSelectedLocation(null)}
            >
              <div className="p-3 max-w-xs">
                <h3 className="font-bold text-lg mb-1">{selectedLocation.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{selectedLocation.city}</p>
                <p className="text-sm text-gray-600 mb-2">{selectedLocation.description}</p>

                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="inline-block px-2 py-1 text-xs text-white rounded font-medium"
                    style={{ backgroundColor: getStatusColor(selectedLocation.category) }}
                  >
                    {selectedLocation.category}
                  </span>
                  <span className="text-xs text-gray-500">
                    {/* Convert sqm → sq ft (1 sqm ≈ 10.7639 sq ft) */}
                    {Math.round(selectedLocation.size_sqm * 10.7639).toLocaleString('en-IN')} sq ft
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedLocation(null);
                      onProposeLand?.(selectedLocation.city);
                    }}
                    className="flex-1 px-3 py-2 bg-[#2E7D32] text-white text-xs rounded hover:bg-[#1B5E20] transition-colors"
                  >
                    Propose Land Here
                  </button>
                  <button
                    onClick={() => {
                      setSelectedLocation(null);
                      onBecomeCaretaker?.(selectedLocation.city);
                    }}
                    className="flex-1 px-3 py-2 border border-[#2E7D32] text-[#2E7D32] text-xs rounded hover:bg-green-50 transition-colors"
                  >
                    Become Guardian
                  </button>
                </div>
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
    </div>
  );
}
