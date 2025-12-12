import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
const isPlaceholderSupabaseUrl = supabaseUrl.includes('placeholder.supabase.co');

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && !isPlaceholderSupabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export interface LandProvider {
  id?: string;
  ref_id: string;
  name: string;
  phone: string;
  email?: string;
  address_line1?: string;
  address_line2?: string;
  city: string;
  state?: string;
  country?: string;
  postal_code?: string;
  latitude?: number;
  longitude?: number;
  land_size: number;
  size_unit: 'sqm' | 'acre' | 'hectare';
  land_type: 'private' | 'community' | 'public';
  ownership_type?: 'self' | 'family' | 'community' | 'institutional';
  current_status: 'vacant' | 'fallow' | 'partially-wooded' | 'cultivated' | 'built-up';
  land_use_goal?: string;
  consent_to_contact?: boolean;
  verification_status?: 'not-verified' | 'in-review' | 'verified' | 'rejected';
  review_comment?: string;
  has_permission: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ForestGuardian {
  id?: string;
  ref_id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  state?: string;
  travel_radius?: number;
  availability: number;
  experience?: string;
  skills?: string[];
  preferred_roles?: string[];
  consent_to_contact?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface NatureSeeker {
  id?: string;
  ref_id: string;
  name: string;
  phone: string;
  email?: string;
  preferred_city: string;
  preferred_state?: string;
  plot_size_range?: string;
  budget_range?: string;
  timeline: '0-3' | '3-6' | '6-12' | '12+';
  intent?: 'buy' | 'lease' | 'invest' | 'learn';
  consent_to_contact?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BirdForestLocation {
  id?: string;
  name: string;
  description: string;
  city: string;
  latitude: number;
  longitude: number;
  category: 'Proposed' | 'In Progress' | 'Developed';
  size_sqm: number;
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AdminUser {
  id?: string;
  email: string;
  password_hash: string;
  created_at?: string;
}

// Generate unique reference ID
export function generateRefId(): string {
  return `BF-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

export function getSupabaseEnvDebug() {
  return {
    url: supabaseUrl,
    anonKeySuffix: supabaseAnonKey ? supabaseAnonKey.slice(-6) : '',
    hasUrl: Boolean(supabaseUrl),
    hasAnonKey: Boolean(supabaseAnonKey),
  };
}

// Land Provider Functions
export async function createLandProvider(data: Omit<LandProvider, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: LandProvider | null; error: any }> {
  const { data: result, error } = await supabase
    .from('land_providers')
    .insert([data])
    .select()
    .single();

  return { data: result, error };
}

export async function getAllLandProviders(): Promise<{ data: LandProvider[] | null; error: any }> {
  const { data, error } = await supabase
    .from('land_providers')
    .select('*')
    .order('created_at', { ascending: false });

  return { data, error };
}

export async function updateLandProvider(id: string, updates: Partial<LandProvider>): Promise<{ data: LandProvider | null; error: any }> {
  const { data: result, error } = await supabase
    .from('land_providers')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  return { data: result, error };
}

export async function deleteLandProvider(id: string): Promise<{ error: any }> {
  const { error } = await supabase
    .from('land_providers')
    .delete()
    .eq('id', id);
  return { error };
}

export async function setLandProviderVerification(id: string, status: LandProvider['verification_status'], review_comment?: string): Promise<{ data: LandProvider | null; error: any }> {
  const { data: result, error } = await supabase
    .from('land_providers')
    .update({ verification_status: status, review_comment })
    .eq('id', id)
    .select()
    .single();
  return { data: result, error };
}

// Forest Guardian Functions
export async function createForestGuardian(data: Omit<ForestGuardian, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: ForestGuardian | null; error: any }> {
  const { data: result, error } = await supabase
    .from('forest_guardians')
    .insert([data])
    .select()
    .single();

  return { data: result, error };
}

export async function getAllForestGuardians(): Promise<{ data: ForestGuardian[] | null; error: any }> {
  const { data, error } = await supabase
    .from('forest_guardians')
    .select('*')
    .order('created_at', { ascending: false });

  return { data, error };
}

export async function updateForestGuardian(id: string, updates: Partial<ForestGuardian>): Promise<{ data: ForestGuardian | null; error: any }> {
  const { data: result, error } = await supabase
    .from('forest_guardians')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data: result, error };
}

export async function deleteForestGuardian(id: string): Promise<{ error: any }> {
  const { error } = await supabase
    .from('forest_guardians')
    .delete()
    .eq('id', id);
  return { error };
}

// Nature Seeker Functions
export async function createNatureSeeker(data: Omit<NatureSeeker, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: NatureSeeker | null; error: any }> {
  const { data: result, error } = await supabase
    .from('nature_seekers')
    .insert([data])
    .select()
    .single();

  return { data: result, error };
}

export async function getAllNatureSeekers(): Promise<{ data: NatureSeeker[] | null; error: any }> {
  const { data, error } = await supabase
    .from('nature_seekers')
    .select('*')
    .order('created_at', { ascending: false });

  return { data, error };
}

export async function updateNatureSeeker(id: string, updates: Partial<NatureSeeker>): Promise<{ data: NatureSeeker | null; error: any }> {
  const { data: result, error } = await supabase
    .from('nature_seekers')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data: result, error };
}

export async function deleteNatureSeeker(id: string): Promise<{ error: any }> {
  const { error } = await supabase
    .from('nature_seekers')
    .delete()
    .eq('id', id);
  return { error };
}

// Bird Oasis Location Functions
export async function getAllBirdForestLocations(): Promise<{ data: BirdForestLocation[] | null; error: any }> {
  const { data, error } = await supabase
    .from('bird_forest_locations')
    .select('*')
    .order('created_at', { ascending: false });

  return { data, error };
}

export async function createBirdForestLocation(data: Omit<BirdForestLocation, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: BirdForestLocation | null; error: any }> {
  const { data: result, error } = await supabase
    .from('bird_forest_locations')
    .insert([data])
    .select()
    .single();
  return { data: result, error };
}

export async function updateBirdForestLocation(id: string | number, updates: Partial<BirdForestLocation>): Promise<{ data: BirdForestLocation | null; error: any }> {
  const { data: result, error } = await supabase
    .from('bird_forest_locations')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data: result, error };
}

export async function deleteBirdForestLocation(id: string | number): Promise<{ error: any }> {
  const { error } = await supabase
    .from('bird_forest_locations')
    .delete()
    .eq('id', id);
  return { error };
}

// Admin Users
export async function createAdminUser(data: { email: string; password_hash: string }): Promise<{ data: AdminUser | null; error: any }> {
  const { data: result, error } = await supabase
    .from('admin_users')
    .insert([{ email: data.email.toLowerCase(), password_hash: data.password_hash }])
    .select()
    .single();

  return { data: result, error };
}

export async function getAdminUserByEmail(email: string): Promise<{ data: AdminUser | null; error: any }> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .eq('email', email.toLowerCase())
    .single();

  if (error && error.code === 'PGRST116') {
    return { data: null, error: null };
  }

  return { data, error };
}

export async function getAdminUserById(id: string): Promise<{ data: AdminUser | null; error: any }> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code === 'PGRST116') {
    return { data: null, error: null };
  }

  return { data, error };
}

// Email Subscriber Functions
export async function createEmailSubscriber(email: string): Promise<{ data: any; error: any }> {
  const { data, error } = await supabase
    .from('email_subscribers')
    .insert([{ email }])
    .select()
    .single();

  return { data, error };
}

// Dashboard Stats
export async function getDashboardStats(): Promise<{
  landProviders: number;
  forestGuardians: number;
  natureSeekers: number;
  totalArea: number;
  proposedSites: number;
  inProgressSites: number;
  developedSites: number;
}> {
  // Get counts for each table
  const [landProvidersRes, forestGuardiansRes, natureSeekersRes, locationsRes] = await Promise.all([
    supabase.from('land_providers').select('*', { count: 'exact', head: true }),
    supabase.from('forest_guardians').select('*', { count: 'exact', head: true }),
    supabase.from('nature_seekers').select('*', { count: 'exact', head: true }),
    supabase.from('bird_forest_locations').select('*'),
  ]);

  const locations = locationsRes.data || [];
  const totalArea = locations.reduce((sum, loc) => sum + (loc.size_sqm || 0), 0);
  const proposedSites = locations.filter(loc => loc.category === 'Proposed').length;
  const inProgressSites = locations.filter(loc => loc.category === 'In Progress').length;
  const developedSites = locations.filter(loc => loc.category === 'Developed').length;

  return {
    landProviders: landProvidersRes.count || 0,
    forestGuardians: forestGuardiansRes.count || 0,
    natureSeekers: natureSeekersRes.count || 0,
    totalArea,
    proposedSites,
    inProgressSites,
    developedSites,
  };
}
