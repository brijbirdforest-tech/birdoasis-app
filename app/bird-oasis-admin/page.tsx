import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { compare } from 'bcryptjs';
import AdminLoginForm, { LoginActionState } from "./AdminLoginForm";
import ConfirmSubmitButton from './ConfirmSubmitButton';
import {
  getAllLandProviders,
  getAllForestGuardians,
  getAllNatureSeekers,
  getAllBirdForestLocations,
  getDashboardStats,
  getAdminUserByEmail,
  getAdminUserById,
  isSupabaseConfigured,
  setLandProviderVerification,
  deleteLandProvider,
  deleteForestGuardian,
  deleteNatureSeeker,
  deleteBirdForestLocation,
} from '@/lib/supabase';
import { getCanonicalUrl, siteConfig } from '@/lib/siteConfig';

const ADMIN_SESSION_COOKIE = 'bird_oasis_admin_session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Bird Oasis admin | ${siteConfig.name}`,
  description:
    'Secure Bird Oasis operations dashboard showing land providers, guardians, and nature seekers in one place.',
  alternates: {
    canonical: getCanonicalUrl('/bird-oasis-admin'),
  },
  openGraph: {
    title: `Bird Oasis admin | ${siteConfig.name}`,
    description:
      'Protected dashboard for reviewing proposals, guardians, and restoration metrics across Bird Oasis.',
    url: getCanonicalUrl('/bird-oasis-admin'),
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Bird Oasis admin | ${siteConfig.name}`,
    description: 'Admin-only dashboard for Bird Oasis operations.',
  },
};

async function getAuthenticatedAdmin() {
  if (!isSupabaseConfigured) {
    return null;
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionId) {
    return null;
  }

  const { data } = await getAdminUserById(sessionId);
  return data ?? null;
}

async function handleAdminLogin(_prevState: LoginActionState, formData: FormData): Promise<LoginActionState> {
  'use server';

  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured. Add your project keys in .env.local.' };
  }

  const email = formData.get('email')?.toString().trim().toLowerCase();
  const password = formData.get('password')?.toString();

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const { data: admin } = await getAdminUserByEmail(email);
  if (!admin?.password_hash) {
    return { error: 'Invalid credentials.' };
  }

  const passwordMatches = await compare(password, admin.password_hash);
  if (!passwordMatches) {
    return { error: 'Invalid credentials.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, admin.id!, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12, // 12 hours
  });

  revalidatePath('/bird-oasis-admin');
  redirect('/bird-oasis-admin');
}

async function handleAdminLogout() {
  'use server';

  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
  revalidatePath('/bird-oasis-admin');
  redirect('/bird-oasis-admin');
}

async function verifyLandProvider(formData: FormData) {
  'use server';
  const id = formData.get('id')?.toString();
  const action = formData.get('action')?.toString();
  const comment = formData.get('comment')?.toString();
  if (!id || !action) return;
  const status = action === 'verify' ? 'verified' : action === 'reject' ? 'rejected' : 'in-review';
  await setLandProviderVerification(id, status as any, comment);
  revalidatePath('/bird-oasis-admin');
}

async function deleteEntity(formData: FormData) {
  'use server';
  const id = formData.get('id')?.toString();
  const entity = formData.get('entity')?.toString();
  if (!id || !entity) return;
  if (entity === 'land_provider') {
    await deleteLandProvider(id);
  } else if (entity === 'forest_guardian') {
    await deleteForestGuardian(id);
  } else if (entity === 'nature_seeker') {
    await deleteNatureSeeker(id);
  } else if (entity === 'bird_forest_location') {
    await deleteBirdForestLocation(id);
  }
  revalidatePath('/bird-oasis-admin');
}

export default async function BirdOasisAdminPage() {
  const adminUser = await getAuthenticatedAdmin();

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <AdminLoginForm loginAction={handleAdminLogin} supabaseConfigured={isSupabaseConfigured} />
      </div>
    );
  }

  const [landProvidersRes, forestGuardiansRes, natureSeekersRes, locationsRes, stats] = await Promise.all([
    getAllLandProviders(),
    getAllForestGuardians(),
    getAllNatureSeekers(),
    getAllBirdForestLocations(),
    getDashboardStats(),
  ]);

  const landProviders = landProvidersRes.data || [];
  const forestGuardians = forestGuardiansRes.data || [];
  const natureSeekers = natureSeekersRes.data || [];
  const locations = locationsRes.data || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-4">
            <div>
              <p className="text-sm uppercase tracking-widest text-gray-500">Bird Oasis Admin</p>
              <h1 className="text-2xl font-bold text-gray-900">Operations Dashboard</h1>
              <p className="text-sm text-gray-500">Signed in as {adminUser.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="px-4 py-2 rounded-md border border-gray-200 text-sm font-medium text-gray-700 hover:text-[#2E7D32]"
              >
                Back to site
              </Link>
              <form action={handleAdminLogout}>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#256528]"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Land Providers</p>
                  <p className="text-3xl font-bold text-gray-800">{stats.landProviders}</p>
                </div>
                <div className="text-4xl">🌱</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Forest Guardians</p>
                  <p className="text-3xl font-bold text-gray-800">{stats.forestGuardians}</p>
                </div>
                <div className="text-4xl">🌳</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Nature Seekers</p>
                  <p className="text-3xl font-bold text-gray-800">{stats.natureSeekers}</p>
                </div>
                <div className="text-4xl">🏡</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Area (sq m)</p>
                  <p className="text-3xl font-bold text-gray-800">
                    {stats.totalArea.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="text-4xl">📏</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-[#9E9E9E]">
              <p className="text-sm text-gray-600 mb-1">Proposed Sites</p>
              <p className="text-2xl font-bold text-gray-800">{stats.proposedSites}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-[#F9A825]">
              <p className="text-sm text-gray-600 mb-1">In Progress Sites</p>
              <p className="text-2xl font-bold text-gray-800">{stats.inProgressSites}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-[#2E7D32]">
              <p className="text-sm text-gray-600 mb-1">Developed Sites</p>
              <p className="text-2xl font-bold text-gray-800">{stats.developedSites}</p>
            </div>
          </div>
        </div>

        {/* Land Providers Table */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Land Providers ({landProviders.length})
          </h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ref ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      City
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Land Size
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Verification
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {landProviders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                        No land providers yet
                      </td>
                    </tr>
                  ) : (
                    landProviders.map((provider) => {
                      const landSize = Number(provider.land_size ?? 0);
                      const verificationStatus =
                        provider.verification_status === 'verified' ? 'verified' : 'not-verified';
                      const createdDate = provider.created_at ? new Date(provider.created_at) : null;

                      return (
                        <tr key={provider.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#2E7D32]">
                            {provider.ref_id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {provider.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {provider.phone}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {provider.city}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {Number.isFinite(landSize) ? landSize.toLocaleString('en-IN') : '--'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                              {provider.land_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span
                              className={`inline-block px-2 py-1 text-xs rounded font-semibold ${
                                verificationStatus === 'verified'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {verificationStatus === 'verified' ? 'Verified' : 'Not Verified Yet'}
                            </span>
                            <div className="mt-2 flex items-center gap-2">
                              <form action={verifyLandProvider} className="flex items-center gap-2">
                                <input type="hidden" name="id" value={provider.id!} />
                                <input type="hidden" name="action" value="verify" />
                                <button type="submit" className="text-xs px-2 py-1 rounded bg-green-600 text-white hover:bg-green-700">Verify</button>
                              </form>
                              <form action={verifyLandProvider} className="flex items-center gap-2">
                                <input type="hidden" name="id" value={provider.id!} />
                                <input type="hidden" name="action" value="reject" />
                                <button type="submit" className="text-xs px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700">Reject</button>
                              </form>
                              <form action={deleteEntity} className="flex items-center gap-2">
                                <input type="hidden" name="id" value={provider.id!} />
                                <input type="hidden" name="entity" value="land_provider" />
                                <ConfirmSubmitButton label="Delete" message="Delete this land provider?" className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300" />
                              </form>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {createdDate ? createdDate.toLocaleDateString('en-IN') : '--'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

          {/* Bird Oasis Locations Table */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Bird Oasis Locations ({locations.length})
            </h2>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size (sq m)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coordinates</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {locations.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                          No locations yet
                        </td>
                      </tr>
                    ) : (
                      locations.map((loc) => (
                        <tr key={loc.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loc.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loc.city}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                              loc.category === 'Developed' ? 'bg-green-100 text-green-800' :
                              loc.category === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {loc.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{(loc.size_sqm || 0).toLocaleString('en-IN')}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{loc.latitude}, {loc.longitude}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{loc.created_at ? new Date(loc.created_at).toLocaleDateString('en-IN') : '--'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <form action={deleteEntity}>
                              <input type="hidden" name="id" value={loc.id!} />
                              <input type="hidden" name="entity" value="bird_forest_location" />
                              <ConfirmSubmitButton label="Delete" message="Delete this location?" className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300" />
                            </form>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        {/* Forest Guardians Table */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Forest Guardians ({forestGuardians.length})
          </h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ref ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      City
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Availability (hrs/week)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {forestGuardians.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                        No forest guardians yet
                      </td>
                    </tr>
                  ) : (
                    forestGuardians.map((guardian) => (
                      <tr key={guardian.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#2E7D32]">
                          {guardian.ref_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {guardian.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {guardian.phone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {guardian.city}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {guardian.availability}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {guardian.created_at ? new Date(guardian.created_at).toLocaleDateString('en-IN') : '--'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <form action={deleteEntity}>
                            <input type="hidden" name="id" value={guardian.id!} />
                            <input type="hidden" name="entity" value="forest_guardian" />
                            <ConfirmSubmitButton label="Delete" message="Delete this guardian?" className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300" />
                          </form>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Nature Seekers Table */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Nature Seekers ({natureSeekers.length})
          </h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ref ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preferred City
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Budget
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Timeline
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {natureSeekers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                        No nature seekers yet
                      </td>
                    </tr>
                  ) : (
                    natureSeekers.map((seeker) => (
                      <tr key={seeker.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#2E7D32]">
                          {seeker.ref_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {seeker.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {seeker.phone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {seeker.preferred_city}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {seeker.budget_range || 'Not specified'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                            {seeker.timeline} months
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {seeker.created_at ? new Date(seeker.created_at).toLocaleDateString('en-IN') : '--'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <form action={deleteEntity}>
                            <input type="hidden" name="id" value={seeker.id!} />
                            <input type="hidden" name="entity" value="nature_seeker" />
                            <ConfirmSubmitButton label="Delete" message="Delete this seeker?" className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-800 hover:bg-gray-300" />
                          </form>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
