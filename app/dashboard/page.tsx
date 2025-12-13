import type { Metadata } from 'next';
import {
  getAllBirdForestLocations,
  getAllForestGuardians,
  getAllLandProviders,
  getAllNatureSeekers,
  getDashboardStats,
  convertAreaToSqm,
  isSupabaseConfigured,
  type LandProvider,
} from '@/lib/supabase';
import { getCanonicalUrl, siteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Impact dashboard | ${siteConfig.name}`,
  description:
    'Live counts of land providers, guardians, nature seekers, and habitat sites across Bird Oasis.',
  alternates: {
    canonical: getCanonicalUrl('/dashboard'),
  },
  openGraph: {
    title: `Impact dashboard | ${siteConfig.name}`,
    description:
      'Explore real-time Bird Oasis progress spanning proposals, guardians, seekers, and habitat development.',
    url: getCanonicalUrl('/dashboard'),
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Impact dashboard | ${siteConfig.name}`,
    description: 'Track the latest habitat restoration progress across Bird Oasis.',
  },
};

const formatNumber = (value: number) => new Intl.NumberFormat('en-IN').format(value);

export default async function DashboardPage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-xl space-y-4 text-center">
          <h1 className="text-3xl font-bold text-slate-900">Impact dashboard</h1>
          <p className="text-slate-600">
            Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to
            your .env.local file so we can load live impact data for everyone.
          </p>
        </div>
      </div>
    );
  }

  const [landProvidersResult, forestGuardiansResult, natureSeekersResult, locationsResult, stats] = await Promise.all([
    getAllLandProviders(),
    getAllForestGuardians(),
    getAllNatureSeekers(),
    getAllBirdForestLocations(),
    getDashboardStats(),
  ]);

  const landProviders = landProvidersResult.data ?? [];
  const forestGuardians = forestGuardiansResult.data ?? [];
  const natureSeekers = natureSeekersResult.data ?? [];
  const locations = locationsResult.data ?? [];
  const totalAreaSqm = stats.totalArea > 0
    ? stats.totalArea
    : landProviders.reduce((sum, provider) => {
        if (provider.is_active === false || provider.verification_status !== 'verified') {
          return sum;
        }
        const areaValue = Number(provider.land_size ?? 0);
        if (!Number.isFinite(areaValue)) {
          return sum;
        }
        const unit = (provider.size_unit ?? 'sqm') as LandProvider['size_unit'];
        return sum + convertAreaToSqm(areaValue, unit);
      }, 0);

  const failedSections = [
    landProvidersResult.error ? 'land providers' : null,
    forestGuardiansResult.error ? 'forest guardians' : null,
    natureSeekersResult.error ? 'nature seekers' : null,
    locationsResult.error ? 'bird oasis locations' : null,
  ].filter(Boolean) as string[];

  const topLandProviders = landProviders.slice(0, 5);
  const topForestGuardians = forestGuardians.slice(0, 5);
  const topNatureSeekers = natureSeekers.slice(0, 5);
  const topLocations = locations.slice(0, 5);

  const totalParticipants = stats.landProviders + stats.forestGuardians + stats.natureSeekers;
  const totalProvidersByStage = stats.proposedSites + stats.inProgressSites + stats.developedSites;
  const activeProviderCityCount = new Set(
    landProviders
      .map((provider) => (provider.city ?? '').trim().toLowerCase())
      .filter(Boolean),
  ).size;
  const lastUpdated = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <section className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-[#1B5E20]">Impact dashboard</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900">
            Live progress of Bird Oasis habitats
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-slate-600">
            This dashboard is visible to everyone and pulls data straight from Supabase so supporters can
            follow growth across the Bird Oasis network in real time.
          </p>
          <p className="text-xs text-slate-500">Last updated: {lastUpdated}</p>
          {failedSections.length > 0 && (
            <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              We could not load {failedSections.join(', ')}. Other sections still show live data.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Network overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Land providers</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(stats.landProviders)}</p>
              <p className="text-xs text-slate-500 mt-2">Projects registered by land stewards ready for regeneration.</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Forest guardians</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(stats.forestGuardians)}</p>
              <p className="text-xs text-slate-500 mt-2">On-ground teams available to tend and nurture microforests.</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Nature seekers</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(stats.natureSeekers)}</p>
              <p className="text-xs text-slate-500 mt-2">People looking to support or live alongside regenerated habitats.</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Total community members</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(totalParticipants)}</p>
              <p className="text-xs text-slate-500 mt-2">Bird Oasis ecosystem across providers, guardians, and seekers.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Habitat footprint</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Total area in sq m</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(Math.round(totalAreaSqm))}</p>
              <p className="text-xs text-slate-500 mt-2">Combined footprint of every Bird Oasis microforest underway.</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Land providers by verification</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(totalProvidersByStage)}</p>
              <div className="mt-3 space-y-1 text-xs text-slate-500">
                <p>Not verified: {formatNumber(stats.proposedSites)}</p>
                <p>In review: {formatNumber(stats.inProgressSites)}</p>
                <p>Verified: {formatNumber(stats.developedSites)}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <p className="text-sm text-slate-500">Active provider cities</p>
              <p className="text-3xl font-bold text-slate-900">{formatNumber(activeProviderCityCount)}</p>
              <p className="text-xs text-slate-500 mt-2">Distinct cities with at least one active land provider.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-slate-900 mb-6">Recent activity</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-900">Land providers</h3>
              <p className="text-xs text-slate-500 mb-4">Showing latest {topLandProviders.length} of {landProviders.length} records.</p>
              <ul className="space-y-3 overflow-y-auto pr-1 max-h-[15rem]">
                {topLandProviders.map((provider) => (
                  <li key={provider.id ?? provider.ref_id} className="rounded-lg border border-slate-100 px-4 py-3">
                    <p className="font-semibold text-slate-900">{provider.name}</p>
                    <p className="text-sm text-slate-600">{provider.city}</p>
                    <p className="text-xs text-slate-500 mt-1">{provider.land_type ?? 'unspecified'} • {formatNumber(Number(provider.land_size ?? 0))} sq m</p>
                  </li>
                ))}
                {topLandProviders.length === 0 && <li className="text-sm text-slate-500">No land providers have signed up yet.</li>}
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-900">Forest guardians</h3>
              <p className="text-xs text-slate-500 mb-4">Showing latest {topForestGuardians.length} of {forestGuardians.length} records.</p>
              <ul className="space-y-3 overflow-y-auto pr-1 max-h-[15rem]">
                {topForestGuardians.map((guardian) => (
                  <li key={guardian.id ?? guardian.ref_id} className="rounded-lg border border-slate-100 px-4 py-3">
                    <p className="font-semibold text-slate-900">{guardian.name}</p>
                    <p className="text-sm text-slate-600">{guardian.city}</p>
                    {guardian.experience && (
                      <p className="text-xs text-slate-500 mt-1">Experience: {guardian.experience}</p>
                    )}
                  </li>
                ))}
                {topForestGuardians.length === 0 && <li className="text-sm text-slate-500">No forest guardians have joined yet.</li>}
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-900">Nature seekers</h3>
              <p className="text-xs text-slate-500 mb-4">Showing latest {topNatureSeekers.length} of {natureSeekers.length} records.</p>
              <ul className="space-y-3 overflow-y-auto pr-1 max-h-[15rem]">
                {topNatureSeekers.map((seeker) => (
                  <li key={seeker.id ?? seeker.ref_id} className="rounded-lg border border-slate-100 px-4 py-3">
                    <p className="font-semibold text-slate-900">{seeker.name}</p>
                    <p className="text-sm text-slate-600">{seeker.preferred_city}</p>
                    <p className="text-xs text-slate-500 mt-1">Timeline: {seeker.timeline} months</p>
                  </li>
                ))}
                {topNatureSeekers.length === 0 && <li className="text-sm text-slate-500">No nature seekers are registered yet.</li>}
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-900">Bird Oasis locations</h3>
              <p className="text-xs text-slate-500 mb-4">Showing latest {topLocations.length} of {locations.length} records.</p>
              <ul className="space-y-3 overflow-y-auto pr-1 max-h-[15rem]">
                {topLocations.map((location) => (
                  <li key={location.id ?? location.name} className="rounded-lg border border-slate-100 px-4 py-3">
                    <p className="font-semibold text-slate-900">{location.name}</p>
                    <p className="text-sm text-slate-600">{location.city}</p>
                    <p className="text-xs text-slate-500 mt-1">{location.category} • {formatNumber(Number(location.size_sqm ?? 0))} sq m</p>
                  </li>
                ))}
                {topLocations.length === 0 && <li className="text-sm text-slate-500">No Bird Oasis locations are published yet.</li>}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
