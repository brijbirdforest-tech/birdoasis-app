export const siteConfig = {
  name: 'Bird Oasis',
  shortName: 'Bird Oasis',
  tagline: 'Restore habitats together',
  description:
    'Bird Oasis connects land providers, forest guardians, and nature seekers to finance microforests and restore bird habitats across India.',
  url: 'https://www.birdoasis.example',
  keywords: [
    'bird habitat restoration',
    'rewilding India',
    'microforest funding',
    'eco volunteering platform',
    'land regeneration',
    'community forestry',
    'carbon-smart habitats',
  ],
  contactEmail: 'hello@birdoasis.example',
  socials: {
    x: 'https://x.com/birdoasis',
    instagram: 'https://www.instagram.com/birdoasis',
    youtube: 'https://www.youtube.com/@birdoasis',
    linkedin: 'https://www.linkedin.com/company/birdoasis',
  },
  defaultOgImage:
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
  hqLocation: {
    city: 'Bengaluru',
    region: 'Karnataka',
    country: 'India',
  },
};

export const getCanonicalUrl = (path = '/') => {
  const cleanBase = siteConfig.url.replace(/\/$/, '');
  const cleanPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
};
