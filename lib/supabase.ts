import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export interface LandProvider {
  id?: string;
  ref_id: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  land_size: number;
  land_type: 'private' | 'community' | 'public';
  current_status: 'vacant' | 'fallow' | 'partially-wooded';
  has_permission: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ForestGuardian {
  id?: string;
  ref_id: string;
  name: string;
  phone: string;
  city: string;
  travel_radius?: number;
  availability: number;
  experience?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NatureSeeker {
  id?: string;
  ref_id: string;
  name: string;
  phone: string;
  preferred_city: string;
  plot_size_range?: string;
  budget_range?: string;
  timeline: '0-3' | '3-6' | '6-12';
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

// Generate unique reference ID
export function generateRefId(): string {
  return `BF-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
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

// Bird Forest Location Functions
export async function getAllBirdForestLocations(): Promise<{ data: BirdForestLocation[] | null; error: any }> {
  const { data, error } = await supabase
    .from('bird_forest_locations')
    .select('*')
    .order('created_at', { ascending: false });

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
