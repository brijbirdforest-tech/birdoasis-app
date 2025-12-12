-- Bird Oasis Database Schema (revamped for scalability and ACID-friendly design)
-- Run these statements in Supabase SQL Editor. This recreates core tables.

-- Safety: drop existing tables if you want a clean slate (order matters for FKs)
DROP TABLE IF EXISTS land_providers CASCADE;
DROP TABLE IF EXISTS forest_guardians CASCADE;
DROP TABLE IF EXISTS nature_seekers CASCADE;
DROP TABLE IF EXISTS bird_forest_locations CASCADE;
DROP TABLE IF EXISTS email_subscribers CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Land Providers capture richer location, ownership, and review metadata
CREATE TABLE land_providers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT,
  country TEXT DEFAULT 'India',
  postal_code TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  land_size NUMERIC NOT NULL,
  size_unit TEXT NOT NULL DEFAULT 'sqm' CHECK (size_unit IN ('sqm', 'acre', 'hectare')),
  land_type TEXT NOT NULL CHECK (land_type IN ('private', 'community', 'public')),
  ownership_type TEXT DEFAULT 'self' CHECK (ownership_type IN ('self', 'family', 'community', 'institutional')),
  current_status TEXT NOT NULL CHECK (current_status IN ('vacant', 'fallow', 'partially-wooded', 'cultivated', 'built-up')),
  land_use_goal TEXT,
  has_permission BOOLEAN DEFAULT FALSE,
  consent_to_contact BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'not-verified' CHECK (verification_status IN ('not-verified', 'in-review', 'verified', 'rejected')),
  review_comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Forest Guardians with skills and availability
CREATE TABLE forest_guardians (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  city TEXT NOT NULL,
  state TEXT,
  travel_radius NUMERIC,
  availability NUMERIC NOT NULL,
  experience TEXT,
  skills TEXT[],
  preferred_roles TEXT[],
  consent_to_contact BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Nature Seekers with clearer intent and budget/timeline
CREATE TABLE nature_seekers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  preferred_city TEXT NOT NULL,
  preferred_state TEXT,
  plot_size_range TEXT,
  budget_range TEXT,
  timeline TEXT NOT NULL CHECK (timeline IN ('0-3', '3-6', '6-12', '12+')),
  intent TEXT CHECK (intent IN ('buy', 'lease', 'invest', 'learn')),
  consent_to_contact BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Bird Oasis Locations stay for map display
CREATE TABLE bird_forest_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Proposed', 'In Progress', 'Developed')),
  size_sqm NUMERIC NOT NULL,
  photo_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Email Subscribers remain simple
CREATE TABLE email_subscribers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Admin Users for protected dashboard access
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes
CREATE INDEX idx_land_providers_created_at ON land_providers(created_at DESC);
CREATE INDEX idx_land_providers_city ON land_providers(city);
CREATE INDEX idx_land_providers_state ON land_providers(state);
CREATE INDEX idx_forest_guardians_city ON forest_guardians(city);
CREATE INDEX idx_forest_guardians_state ON forest_guardians(state);
CREATE INDEX idx_nature_seekers_city ON nature_seekers(preferred_city);
CREATE INDEX idx_nature_seekers_state ON nature_seekers(preferred_state);
CREATE INDEX idx_bird_forest_locations_category ON bird_forest_locations(category);

-- updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';

CREATE TRIGGER trg_land_providers_updated_at BEFORE UPDATE ON land_providers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_forest_guardians_updated_at BEFORE UPDATE ON forest_guardians
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_nature_seekers_updated_at BEFORE UPDATE ON nature_seekers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_bird_forest_locations_updated_at BEFORE UPDATE ON bird_forest_locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
