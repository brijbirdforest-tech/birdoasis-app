-- Bird Forest Database Schema
-- Run these queries in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Land Providers Table
CREATE TABLE land_providers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  city TEXT NOT NULL,
  land_size NUMERIC NOT NULL,
  land_type TEXT NOT NULL CHECK (land_type IN ('private', 'community', 'public')),
  current_status TEXT NOT NULL CHECK (current_status IN ('vacant', 'fallow', 'partially-wooded')),
  has_permission BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Forest Guardians Table
CREATE TABLE forest_guardians (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  travel_radius NUMERIC,
  availability NUMERIC NOT NULL,
  experience TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Nature Seekers Table
CREATE TABLE nature_seekers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  preferred_city TEXT NOT NULL,
  plot_size_range TEXT,
  budget_range TEXT,
  timeline TEXT NOT NULL CHECK (timeline IN ('0-3', '3-6', '6-12')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Bird Forest Locations Table
CREATE TABLE bird_forest_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Proposed', 'In Progress', 'Developed')),
  size_sqm NUMERIC NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Email Subscribers Table
CREATE TABLE email_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create indexes for better query performance
CREATE INDEX idx_land_providers_created_at ON land_providers(created_at DESC);
CREATE INDEX idx_land_providers_city ON land_providers(city);
CREATE INDEX idx_forest_guardians_created_at ON forest_guardians(created_at DESC);
CREATE INDEX idx_forest_guardians_city ON forest_guardians(city);
CREATE INDEX idx_nature_seekers_created_at ON nature_seekers(created_at DESC);
CREATE INDEX idx_nature_seekers_preferred_city ON nature_seekers(preferred_city);
CREATE INDEX idx_bird_forest_locations_category ON bird_forest_locations(category);

-- Insert initial bird forest locations
INSERT INTO bird_forest_locations (name, description, city, latitude, longitude, category, size_sqm) VALUES
  ('Pune Periphery', 'Open land suitable for bird forest development', 'Pune', 18.5204, 73.8567, 'Proposed', 10000),
  ('Gurugram Sector 76', 'Active development with native tree plantation', 'Gurugram', 28.4089, 77.0267, 'In Progress', 4500),
  ('Outer Bengaluru, Sarjapur', 'Thriving bird habitat with 50+ species recorded', 'Bengaluru', 12.9072, 77.7385, 'Developed', 15200),
  ('Navi Mumbai Green Belt', 'Community land proposed for bird conservation', 'Navi Mumbai', 19.0330, 73.0297, 'Proposed', 8300),
  ('Hyderabad Outer Ring Road', 'Development in progress with water features', 'Hyderabad', 17.4065, 78.4772, 'In Progress', 12000),
  ('Chennai ECR Corridor', 'Coastal bird forest with wetland habitat', 'Chennai', 12.9121, 80.2273, 'Developed', 6700);

-- Enable Row Level Security (RLS)
ALTER TABLE land_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE forest_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE nature_seekers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bird_forest_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_subscribers ENABLE ROW LEVEL SECURITY;

-- Create policies for public insert access
CREATE POLICY "Allow public insert for land_providers" ON land_providers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert for forest_guardians" ON forest_guardians
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert for nature_seekers" ON nature_seekers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert for email_subscribers" ON email_subscribers
  FOR INSERT WITH CHECK (true);

-- Create policies for public read access to locations
CREATE POLICY "Allow public read for bird_forest_locations" ON bird_forest_locations
  FOR SELECT USING (true);

-- Create policies for authenticated users to read all data (for dashboard)
CREATE POLICY "Allow authenticated read for land_providers" ON land_providers
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated read for forest_guardians" ON forest_guardians
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated read for nature_seekers" ON nature_seekers
  FOR SELECT USING (auth.role() = 'authenticated');

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updating updated_at
CREATE TRIGGER update_land_providers_updated_at BEFORE UPDATE ON land_providers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_forest_guardians_updated_at BEFORE UPDATE ON forest_guardians
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_nature_seekers_updated_at BEFORE UPDATE ON nature_seekers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bird_forest_locations_updated_at BEFORE UPDATE ON bird_forest_locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
