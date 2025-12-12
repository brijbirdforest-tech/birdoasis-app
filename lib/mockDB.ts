// Mock database for Bird Oasis locations
export interface LocationMarker {
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  category: 'Proposed' | 'In Progress' | 'Developed';
  size_sqm: number;
  city: string;
}

// Mock data - Indian Bird Oasis locations
export const mockLocations: LocationMarker[] = [
  {
    id: 1,
    name: "Pune Periphery",
    description: "Open land suitable for Bird Oasis development",
    latitude: 18.5204,
    longitude: 73.8567,
    category: "Proposed",
    size_sqm: 10000,
    city: "Pune",
  },
  {
    id: 2,
    name: "Gurugram Sector 76",
    description: "Active development with native tree plantation",
    latitude: 28.4089,
    longitude: 77.0267,
    category: "In Progress",
    size_sqm: 4500,
    city: "Gurugram",
  },
  {
    id: 3,
    name: "Outer Bengaluru, Sarjapur",
    description: "Thriving bird habitat with 50+ species recorded",
    latitude: 12.9072,
    longitude: 77.7385,
    category: "Developed",
    size_sqm: 15200,
    city: "Bengaluru",
  },
  {
    id: 4,
    name: "Navi Mumbai Green Belt",
    description: "Community land proposed for bird conservation",
    latitude: 19.0330,
    longitude: 73.0297,
    category: "Proposed",
    size_sqm: 8300,
    city: "Navi Mumbai",
  },
  {
    id: 5,
    name: "Hyderabad Outer Ring Road",
    description: "Development in progress with water features",
    latitude: 17.4065,
    longitude: 78.4772,
    category: "In Progress",
    size_sqm: 12000,
    city: "Hyderabad",
  },
  {
    id: 6,
    name: "Chennai ECR Corridor",
    description: "Coastal Bird Oasis with wetland habitat",
    latitude: 12.9121,
    longitude: 80.2273,
    category: "Developed",
    size_sqm: 6700,
    city: "Chennai",
  },
];

// Simulating async database fetch
export async function getLocations(): Promise<LocationMarker[]> {
  // Try to fetch from Supabase first
  try {
    const { getAllBirdForestLocations, isSupabaseConfigured } = await import('./supabase');
    if (!isSupabaseConfigured) {
      throw new Error('Supabase not configured');
    }
    const { data, error } = await getAllBirdForestLocations();

    if (!error && data && data.length > 0) {
      // Convert Supabase data to LocationMarker format
      return data.map((loc: any) => ({
        id: parseInt(loc.id) || Math.random(),
        name: loc.name,
        description: loc.description,
        latitude: loc.latitude,
        longitude: loc.longitude,
        category: loc.category,
        size_sqm: loc.size_sqm,
        city: loc.city,
      }));
    }
  } catch (error) {
    console.log('Supabase unavailable, using built-in mocks');
  }

  // Fallback to mock data (used only when DB not available)
  await new Promise((resolve) => setTimeout(resolve, 100));
  return mockLocations;
}

// Get location by ID
export async function getLocationById(id: number): Promise<LocationMarker | undefined> {
  try {
    const { supabase, isSupabaseConfigured } = await import('./supabase');
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('bird_forest_locations')
        .select('*')
        .eq('id', id)
        .single();
      if (!error && data) {
        return {
          id: parseInt(data.id) || id,
          name: data.name,
          description: data.description,
          latitude: data.latitude,
          longitude: data.longitude,
          category: data.category,
          size_sqm: data.size_sqm,
          city: data.city,
        };
      }
    }
  } catch {}
  await new Promise((resolve) => setTimeout(resolve, 50));
  return mockLocations.find((location) => location.id === id);
}
