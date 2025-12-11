import { getLocations } from '@/lib/mockDB';
import MapComponent from '@/components/MapComponent';

// Force dynamic rendering for Google Maps
export const dynamic = 'force-dynamic';

export default async function MapPage() {
  // Fetch locations from mock database
  const locations = await getLocations();

  // Get Google Maps API key from environment variables
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Location Map
          </h1>
          <p className="text-gray-600">
            Explore {locations.length} locations marked on the map
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <MapComponent locations={locations} apiKey={apiKey} />
        </div>

        <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            All Locations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {locations.map((location) => (
              <div
                key={location.id}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold text-lg text-gray-800 mb-1">
                  {location.name}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {location.description}
                </p>
                <div className="flex justify-between items-center">
                  <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                    {location.category}
                  </span>
                  <span className="text-xs text-gray-500">
                    {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
