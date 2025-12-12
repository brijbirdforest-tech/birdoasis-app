import type { Metadata } from 'next';
import { getLocations } from '@/lib/mockDB';
import MapComponent from '@/components/MapComponent';
import { getCanonicalUrl, siteConfig } from '@/lib/siteConfig';

// Force dynamic rendering for Google Maps
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Bird Oasis map | ${siteConfig.name}`,
  description:
    'Browse every Bird Oasis habitat-in-progress on an interactive map, filter by stage, and discover volunteer or funding opportunities.',
  alternates: {
    canonical: getCanonicalUrl('/map'),
  },
  openGraph: {
    title: `Bird Oasis map | ${siteConfig.name}`,
    description:
      'Interactive atlas of proposed, in-progress, and developed regenerative plots nurtured by Bird Oasis guardians.',
    url: getCanonicalUrl('/map'),
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Bird Oasis map | ${siteConfig.name}`,
    description: 'Zoom into live Indian habitat restoration sites curated by Bird Oasis.',
  },
};

export default async function MapPage() {
  const locations = await getLocations();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <main className="min-h-screen bg-bg pattern-grid py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-3 text-center">
          <p className="floating-pill mx-auto">Interactive atlas</p>
          <h1 className="text-4xl font-bold text-slate-900">Bird Oasis locations</h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Explore {locations.length} habitats-in-progress, from proposed soil-regeneration pilots to developed canopy sanctuaries.
          </p>
        </header>

        <div className="section-shell bg-white/85">
          <MapComponent locations={locations} apiKey={apiKey} />
        </div>

        <div className="section-shell bg-white/90">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">All locations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {locations.map((location) => (
              <div
                key={location.id}
                className="p-5 rounded-2xl border border-[#1B5E20]/15 hover:border-[#1B5E20]/40 hover:-translate-y-0.5 transition-all bg-white"
              >
                <h3 className="font-semibold text-xl text-slate-900 mb-1">{location.name}</h3>
                <p className="text-sm text-slate-500 mb-2">{location.city}</p>
                <p className="text-sm text-slate-600 mb-4">{location.description}</p>
                <div className="flex justify-between items-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full text-white" style={{ backgroundColor: location.category === 'Developed' ? '#2E7D32' : location.category === 'In Progress' ? '#F9A825' : '#9E9E9E' }}>
                    {location.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {location.latitude.toFixed(2)}, {location.longitude.toFixed(2)}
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
