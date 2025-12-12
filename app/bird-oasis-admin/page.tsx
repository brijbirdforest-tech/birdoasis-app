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
  updateLandProvider,
  updateForestGuardian,
  updateNatureSeeker,
  updateBirdForestLocation,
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

type RawSearchParams = Record<string, string | string[] | undefined>;
type NormalizedSearchParams = Record<string, string>;
type SearchParamsInput = RawSearchParams | SearchParamsLike | undefined;

function isPromise<T>(value: unknown): value is Promise<T> {
  return Boolean(value) && typeof (value as Promise<T>).then === 'function';
}

type SearchParamsLike = {
  forEach: (callback: (value: string, key: string) => void) => void;
  entries: () => IterableIterator<[string, string]>;
};

function isSearchParamsLike(value: unknown): value is SearchParamsLike {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<SearchParamsLike>;
  return typeof candidate.forEach === 'function' && typeof candidate.entries === 'function';
}

function normalizeSearchParams(searchParams?: SearchParamsInput): NormalizedSearchParams {
  const normalized: NormalizedSearchParams = {};
  if (!searchParams) {
    return normalized;
  }

  const entries: Array<[string, string | string[] | undefined]> = [];

  if (isSearchParamsLike(searchParams)) {
    searchParams.forEach((value, key) => {
      entries.push([key, value]);
    });
  } else {
    entries.push(...Object.entries(searchParams));
  }

  for (const [key, value] of entries) {
    if (typeof value === 'string') {
      normalized[key] = value;
      continue;
    }
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'string') {
      normalized[key] = value[0] as string;
    }
  }

  return normalized;
}

function createQueryStringBuilder(baseParams: NormalizedSearchParams) {
  return (
    overrides: Record<string, string | null | undefined> = {},
    prefixesToClear: string[] = [],
  ) => {
    const params = new URLSearchParams();

    Object.entries(baseParams).forEach(([key, value]) => {
      if (prefixesToClear.some((prefix) => key.startsWith(prefix))) {
        return;
      }
      if (value) {
        params.set(key, value);
      }
    });

    Object.entries(overrides).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
  };
}

function matchesStatus(filter: string, isActive?: boolean) {
  if (filter === 'active') {
    return isActive !== false;
  }
  if (filter === 'inactive') {
    return isActive === false;
  }
  return true;
}

function matchesQuery(query: string, fields: Array<string | null | undefined>) {
  if (!query) {
    return true;
  }
  return fields.some((field) => field?.toLowerCase().includes(query));
}

const SCROLL_THRESHOLD = 5;

function getScrollWrapperClass(length: number) {
  return length > SCROLL_THRESHOLD ? 'max-h-96 overflow-y-auto' : '';
}

function PersistedParams({
  params,
  excludePrefix,
}: {
  params: NormalizedSearchParams;
  excludePrefix: string;
}) {
  return (
    <>
      {Object.entries(params)
        .filter(([key]) => !key.startsWith(excludePrefix))
        .map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
    </>
  );
}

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

async function setEntityActiveState(formData: FormData) {
  'use server';
  const id = formData.get('id')?.toString();
  const entity = formData.get('entity')?.toString();
  const active = formData.get('active')?.toString();
  if (!id || !entity || active === undefined) return;
  const isActive = active === 'true';

  if (entity === 'land_provider') {
    await updateLandProvider(id, { is_active: isActive });
  } else if (entity === 'forest_guardian') {
    await updateForestGuardian(id, { is_active: isActive });
  } else if (entity === 'nature_seeker') {
    await updateNatureSeeker(id, { is_active: isActive });
  } else if (entity === 'bird_forest_location') {
    await updateBirdForestLocation(id, { is_active: isActive });
  }
  revalidatePath('/bird-oasis-admin');
}

export default async function BirdOasisAdminPage({
  searchParams,
}: {
  searchParams?: SearchParamsInput | Promise<SearchParamsInput>;
}) {
  const adminUser = await getAuthenticatedAdmin();

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <AdminLoginForm loginAction={handleAdminLogin} supabaseConfigured={isSupabaseConfigured} />
      </div>
    );
  }

  const [landProvidersRes, forestGuardiansRes, natureSeekersRes, locationsRes, stats] = await Promise.all([
    getAllLandProviders({ includeInactive: true }),
    getAllForestGuardians({ includeInactive: true }),
    getAllNatureSeekers({ includeInactive: true }),
    getAllBirdForestLocations({ includeInactive: true }),
    getDashboardStats(),
  ]);

  const landProviders = landProvidersRes.data || [];
  const forestGuardians = forestGuardiansRes.data || [];
  const natureSeekers = natureSeekersRes.data || [];
  const locations = locationsRes.data || [];

  const resolvedSearchParams = isPromise<SearchParamsInput>(searchParams) ? await searchParams : searchParams;
  const normalizedSearchParams = normalizeSearchParams(resolvedSearchParams);
  const buildQueryString = createQueryStringBuilder(normalizedSearchParams);

  const lpStatusFilter = normalizedSearchParams.lpStatus ?? 'all';
  const lpQueryRaw = normalizedSearchParams.lpQuery ?? '';
  const lpQuery = lpQueryRaw.trim().toLowerCase();

  const fgStatusFilter = normalizedSearchParams.fgStatus ?? 'all';
  const fgQueryRaw = normalizedSearchParams.fgQuery ?? '';
  const fgQuery = fgQueryRaw.trim().toLowerCase();

  const nsStatusFilter = normalizedSearchParams.nsStatus ?? 'all';
  const nsQueryRaw = normalizedSearchParams.nsQuery ?? '';
  const nsQuery = nsQueryRaw.trim().toLowerCase();

  const locStatusFilter = normalizedSearchParams.locStatus ?? 'all';
  const locQueryRaw = normalizedSearchParams.locQuery ?? '';
  const locQuery = locQueryRaw.trim().toLowerCase();
  const locCategoryFilter = normalizedSearchParams.locCategory ?? 'all';

  const filteredLandProviders = landProviders.filter((provider) =>
    matchesStatus(lpStatusFilter, provider.is_active) &&
    matchesQuery(lpQuery, [provider.name, provider.city, provider.ref_id, provider.phone, provider.land_type]),
  );
  const filteredForestGuardians = forestGuardians.filter((guardian) =>
    matchesStatus(fgStatusFilter, guardian.is_active) &&
    matchesQuery(fgQuery, [guardian.name, guardian.city, guardian.experience, guardian.skills?.join(', ')]),
  );
  const filteredNatureSeekers = natureSeekers.filter((seeker) =>
    matchesStatus(nsStatusFilter, seeker.is_active) &&
    matchesQuery(nsQuery, [
      seeker.name,
      seeker.preferred_city,
      seeker.budget_range,
      seeker.intent,
      seeker.timeline,
    ]),
  );
  const filteredLocations = locations.filter((location) => {
    const statusMatch = matchesStatus(locStatusFilter, location.is_active);
    const categoryMatch = locCategoryFilter === 'all' || location.category === locCategoryFilter;
    return (
      statusMatch &&
      categoryMatch &&
      matchesQuery(locQuery, [location.name, location.city, location.category, location.description])
    );
  });

  const landProviderScrollClass = getScrollWrapperClass(filteredLandProviders.length);
  const locationScrollClass = getScrollWrapperClass(filteredLocations.length);
  const guardianScrollClass = getScrollWrapperClass(filteredForestGuardians.length);
  const natureSeekerScrollClass = getScrollWrapperClass(filteredNatureSeekers.length);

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
                  <p className="text-xs text-gray-500 mt-1">
                    ≈ {Math.round(stats.totalAreaSqFt).toLocaleString('en-IN')} sq ft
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
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Land Providers ({filteredLandProviders.length} of {landProviders.length})
              </h2>
              <p className="text-sm text-gray-500">Filter by status or search by name, city, or phone.</p>
            </div>
            <form method="GET" className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <PersistedParams params={normalizedSearchParams} excludePrefix="lp" />
              <input
                type="text"
                name="lpQuery"
                defaultValue={lpQueryRaw}
                placeholder="Search records"
                className="w-full sm:w-56 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
              />
              <select
                name="lpStatus"
                defaultValue={lpStatusFilter}
                className="w-full sm:w-40 rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
              >
                <option value="all">All statuses</option>
                <option value="active">Active only</option>
                <option value="inactive">Inactive only</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-[#2E7D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256528]"
              >
                Apply
              </button>
              {(lpStatusFilter !== 'all' || lpQueryRaw) && (
                <Link
                  href={`/bird-oasis-admin${buildQueryString({}, ['lp'])}`}
                  className="text-sm font-medium text-[#2E7D32] hover:underline"
                >
                  Reset
                </Link>
              )}
            </form>
          </div>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <div className={landProviderScrollClass}>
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
                        Status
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
                    {filteredLandProviders.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="px-6 py-4 text-center text-gray-500">
                          {landProviders.length === 0
                            ? 'No land providers yet'
                            : 'No land providers match the current filters'}
                        </td>
                      </tr>
                    ) : (
                      filteredLandProviders.map((provider) => {
                        const landSize = Number(provider.land_size ?? 0);
                        const verificationStatus =
                          provider.verification_status === 'verified' ? 'verified' : 'not-verified';
                        const createdDate = provider.created_at ? new Date(provider.created_at) : null;
                        const isActive = provider.is_active !== false;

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
                                className={`inline-flex items-center rounded px-2 py-1 text-xs font-semibold ${
                                  isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                                }`}
                              >
                                {isActive ? 'Active' : 'Inactive'}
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
                              <div className="mt-2 flex flex-wrap items-center gap-2">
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
                                <form action={setEntityActiveState} className="flex items-center gap-2">
                                  <input type="hidden" name="id" value={provider.id!} />
                                  <input type="hidden" name="entity" value="land_provider" />
                                  <input type="hidden" name="active" value={(!isActive).toString()} />
                                  <ConfirmSubmitButton
                                    label={isActive ? 'Mark inactive' : 'Activate'}
                                    message={isActive ? 'Mark this land provider as inactive?' : 'Reactivate this land provider?'}
                                    className={`text-xs px-2 py-1 rounded ${
                                      isActive
                                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                                        : 'bg-green-600 text-white hover:bg-green-700'
                                    }`}
                                  />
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
        </div>

          {/* Bird Oasis Locations Table */}
          <div className="mb-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Bird Oasis Locations ({filteredLocations.length} of {locations.length})
                </h2>
                <p className="text-sm text-gray-500">Filter by phase, status, or search by name/city.</p>
              </div>
              <form method="GET" className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <PersistedParams params={normalizedSearchParams} excludePrefix="loc" />
                <input
                  type="text"
                  name="locQuery"
                  defaultValue={locQueryRaw}
                  placeholder="Search locations"
                  className="w-full sm:w-48 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
                />
                <select
                  name="locCategory"
                  defaultValue={locCategoryFilter}
                  className="w-full sm:w-40 rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
                >
                  <option value="all">All categories</option>
                  <option value="Proposed">Proposed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Developed">Developed</option>
                </select>
                <select
                  name="locStatus"
                  defaultValue={locStatusFilter}
                  className="w-full sm:w-40 rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active only</option>
                  <option value="inactive">Inactive only</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-md bg-[#2E7D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256528]"
                >
                  Apply
                </button>
                {(locStatusFilter !== 'all' || locCategoryFilter !== 'all' || locQueryRaw) && (
                  <Link
                    href={`/bird-oasis-admin${buildQueryString({}, ['loc'])}`}
                    className="text-sm font-medium text-[#2E7D32] hover:underline"
                  >
                    Reset
                  </Link>
                )}
              </form>
            </div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <div className={locationScrollClass}>
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size (sq m)</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coordinates</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredLocations.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                            {locations.length === 0
                              ? 'No locations yet'
                              : 'No locations match the current filters'}
                          </td>
                        </tr>
                      ) : (
                        filteredLocations.map((loc) => {
                          const isActive = loc.is_active !== false;
                          return (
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
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                <span
                                  className={`inline-flex items-center rounded px-2 py-1 text-xs font-semibold ${
                                    isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                                  }`}
                                >
                                  {isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{loc.created_at ? new Date(loc.created_at).toLocaleDateString('en-IN') : '--'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <form action={setEntityActiveState}>
                                  <input type="hidden" name="id" value={loc.id!} />
                                  <input type="hidden" name="entity" value="bird_forest_location" />
                                  <input type="hidden" name="active" value={(!isActive).toString()} />
                                  <ConfirmSubmitButton
                                    label={isActive ? 'Mark inactive' : 'Activate'}
                                    message={isActive ? 'Hide this location from public listings?' : 'Show this location publicly again?'}
                                    className={`text-xs px-2 py-1 rounded ${
                                      isActive
                                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                                        : 'bg-green-600 text-white hover:bg-green-700'
                                    }`}
                                  />
                                </form>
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
          </div>

        {/* Forest Guardians Table */}
        <div className="mb-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Forest Guardians ({filteredForestGuardians.length} of {forestGuardians.length})
              </h2>
              <p className="text-sm text-gray-500">Filter by availability status or search by city.</p>
            </div>
            <form method="GET" className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <PersistedParams params={normalizedSearchParams} excludePrefix="fg" />
              <input
                type="text"
                name="fgQuery"
                defaultValue={fgQueryRaw}
                placeholder="Search guardians"
                className="w-full sm:w-48 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
              />
              <select
                name="fgStatus"
                defaultValue={fgStatusFilter}
                className="w-full sm:w-40 rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
              >
                <option value="all">All statuses</option>
                <option value="active">Active only</option>
                <option value="inactive">Inactive only</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-[#2E7D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256528]"
              >
                Apply
              </button>
              {(fgStatusFilter !== 'all' || fgQueryRaw) && (
                <Link
                  href={`/bird-oasis-admin${buildQueryString({}, ['fg'])}`}
                  className="text-sm font-medium text-[#2E7D32] hover:underline"
                >
                  Reset
                </Link>
              )}
            </form>
          </div>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <div className={guardianScrollClass}>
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
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredForestGuardians.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                          {forestGuardians.length === 0
                            ? 'No forest guardians yet'
                            : 'No guardians match the current filters'}
                        </td>
                      </tr>
                    ) : (
                      filteredForestGuardians.map((guardian) => {
                        const isActive = guardian.is_active !== false;
                        return (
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
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <span
                                className={`inline-flex items-center rounded px-2 py-1 text-xs font-semibold ${
                                  isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                                }`}
                              >
                                {isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {guardian.created_at ? new Date(guardian.created_at).toLocaleDateString('en-IN') : '--'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <form action={setEntityActiveState}>
                                <input type="hidden" name="id" value={guardian.id!} />
                                <input type="hidden" name="entity" value="forest_guardian" />
                                <input type="hidden" name="active" value={(!isActive).toString()} />
                                <ConfirmSubmitButton
                                  label={isActive ? 'Mark inactive' : 'Activate'}
                                  message={isActive ? 'Disable this guardian profile?' : 'Reactivate this guardian?'}
                                  className={`text-xs px-2 py-1 rounded ${
                                    isActive
                                      ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                                      : 'bg-green-600 text-white hover:bg-green-700'
                                  }`}
                                />
                              </form>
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
        </div>

        {/* Nature Seekers Table */}
        <div className="mb-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Nature Seekers ({filteredNatureSeekers.length} of {natureSeekers.length})
              </h2>
              <p className="text-sm text-gray-500">Filter by interest status or search by city/timeline.</p>
            </div>
            <form method="GET" className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <PersistedParams params={normalizedSearchParams} excludePrefix="ns" />
              <input
                type="text"
                name="nsQuery"
                defaultValue={nsQueryRaw}
                placeholder="Search seekers"
                className="w-full sm:w-48 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
              />
              <select
                name="nsStatus"
                defaultValue={nsStatusFilter}
                className="w-full sm:w-40 rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[#2E7D32] focus:ring-[#2E7D32]"
              >
                <option value="all">All statuses</option>
                <option value="active">Active only</option>
                <option value="inactive">Inactive only</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-[#2E7D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#256528]"
              >
                Apply
              </button>
              {(nsStatusFilter !== 'all' || nsQueryRaw) && (
                <Link
                  href={`/bird-oasis-admin${buildQueryString({}, ['ns'])}`}
                  className="text-sm font-medium text-[#2E7D32] hover:underline"
                >
                  Reset
                </Link>
              )}
            </form>
          </div>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <div className={natureSeekerScrollClass}>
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
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredNatureSeekers.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-6 py-4 text-center text-gray-500">
                          {natureSeekers.length === 0
                            ? 'No nature seekers yet'
                            : 'No seekers match the current filters'}
                        </td>
                      </tr>
                    ) : (
                      filteredNatureSeekers.map((seeker) => {
                        const isActive = seeker.is_active !== false;
                        return (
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
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <span
                                className={`inline-flex items-center rounded px-2 py-1 text-xs font-semibold ${
                                  isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                                }`}
                              >
                                {isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {seeker.created_at ? new Date(seeker.created_at).toLocaleDateString('en-IN') : '--'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <form action={setEntityActiveState}>
                                <input type="hidden" name="id" value={seeker.id!} />
                                <input type="hidden" name="entity" value="nature_seeker" />
                                <input type="hidden" name="active" value={(!isActive).toString()} />
                                <ConfirmSubmitButton
                                  label={isActive ? 'Mark inactive' : 'Activate'}
                                  message={isActive ? 'Pause this inquiry?' : 'Reactivate this inquiry?'}
                                  className={`text-xs px-2 py-1 rounded ${
                                    isActive
                                      ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                                      : 'bg-green-600 text-white hover:bg-green-700'
                                  }`}
                                />
                              </form>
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
        </div>
      </main>
    </div>
  );
}
