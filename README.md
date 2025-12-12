# Bird Oasis - MVP Website

**Access Your Bird Oasis Without Owning the Land**

A single-page MVP website designed to attract and convert three types of users:
1. **Land Providers** - Those with land to propose for Bird Oasiss
2. **Forest Guardians** - Volunteers who can maintain forests
3. **Nature Seekers** - People wanting to live next to Bird Oasiss

## Features
- **Three Role Cards** - Conversion-focused cards for each user type
- **Form Modals** - Simple 4-6 field forms for lead capture
- **How It Works** - 3-step visual explanation
- **Responsive Design** - Mobile-first with Tailwind CSS
### 1. Install Dependencies


### 2. Set Up Google Maps API Key
3. Create a `.env.local` file in the root directory:

```

4. Add your API key to `.env.local`:

```
```bash
npm run dev
```
## Project Structure

```
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Main Bird Oasis MVP page
│   └── globals.css            # Global styles
├── components/
│   ├── Header.tsx             # Sticky navigation header
│   ├── ImpactCounters.tsx     # Animated impact statistics
│   └── mockDB.ts              # Mock database with Indian Bird Oasis locations
└── .env.local.example         # Example environment variables
```

## Mock Database

The application uses a mock database (`lib/mockDB.ts`) with 6 Bird Oasis locations across India:

- **Pune Periphery** - Proposed (10,000 sq m)
- **Gurugram Sector 76** - In Progress (4,500 sq m)
- **Outer Bengaluru, Sarjapur** - Developed (15,200 sq m)
- **Navi Mumbai Green Belt** - Proposed (8,300 sq m)
- **Hyderabad Outer Ring Road** - In Progress (12,000 sq m)
- **Chennai ECR Corridor** - Developed (6,700 sq m)

You can easily extend this by adding more locations to the `mockLocations` array or replacing it with a real database connection (PostgreSQL, MongoDB, Airtable, or Google Sheets).

## Technologies Used

- **Next.js 16** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **@vis.gl/react-google-maps** - Google Maps integration

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
## User Flows

### 1. Land Provider Flow
- Click "Start" or "List Your Land" button
- Fill in 7 fields: Name, Phone, Email (optional), City, Land Size, Land Type, Current Status
- Check permission checkbox
- Submit → Receive reference ID (BF-XXXXX)

### 2. Forest Guardian Flow
- Click "Become a Guardian" button
- Fill in 6 fields: Name, Phone, City, Travel Radius (optional), Availability, Experience (optional)
- Submit → Receive reference ID

### 3. Nature Seeker Flow
- Click "Find Land Near Forests" button
- Fill in 6 fields: Name, Phone, City, Plot Size (optional), Budget (optional), Timeline
- Submit → Receive reference ID

### Map Interactions
- Click markers to see location details
- Two CTAs in each info window:
  - "Propose Land Here" → Opens Land Provider form
  - "Become Guardian" → Opens Forest Guardian form

## Design System

- **Primary Green**: #2E7D32
- **Amber (In Progress)**: #F9A825
- **Grey (Proposed)**: #9E9E9E
- **Typography**: System fonts with Tailwind CSS
- **Mobile-first**: Fully responsive design

## Performance

- Lazy-loaded map (loads on user click)
- Optimized for <2MB total payload
- Target LCP <2.5s on 3G networks

## Accessibility

- WCAG AA contrast ratios
- Keyboard navigation for all forms and modals
- Focus states on all interactive elements
- Semantic HTML with proper headings

## Supabase Integration

The application now includes **full Supabase integration** for data storage and retrieval:

### Features
- ✅ All form submissions saved to Supabase database
- ✅ Real-time data syncing
- ✅ Authenticated admin dashboard at `/bird-oasis-admin`
- ✅ Secure Row Level Security (RLS) policies
- ✅ Automatic fallback to mock data if Supabase not configured

### Setup Supabase

See **[SUPABASE_SETUP.md](SUPABASE_SETUP.md)** for detailed step-by-step instructions.

Quick start:
1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL schema from `supabase-schema.sql`
3. Add credentials to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```
4. Restart the dev server

### Admin Access

Admins are stored inside the new `admin_users` table. Create at least one record before trying to sign in:

1. Generate a bcrypt hash for your desired password:
  ```bash
  node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('your-password', 10));"
  ```
2. Insert the admin via Supabase SQL editor:
  ```sql
  INSERT INTO admin_users (email, password_hash)
  VALUES ('admin@birdoasis.in', '$2a$10$yourHashedPasswordHere');
  ```
3. Visit `/bird-oasis-admin`, enter the same email + password, and you will be signed in for 12 hours.

### Dashboard

Access the protected admin dashboard at `http://localhost:3000/bird-oasis-admin` (email + password required) to view:
- **Overview Stats**: Total submissions, area, site statuses
- **Land Providers Table**: All land submissions with details
- **Forest Guardians Table**: Volunteer registrations
- **Nature Seekers Table**: Land seeker inquiries

## Next Steps for Production

1. ✅ ~~Connect forms to backend~~ - **DONE with Supabase**
2. Add analytics events (Google Analytics, Mixpanel, or Plausible)
3. Enable email notifications for form submissions (Supabase triggers)
4. Add WhatsApp integration for instant communication
5. Implement proper error handling and retry logic
6. Harden admin auth (role-based access, password rotation, audit logs)
7. Set up proper Google Maps billing alerts
8. Add file upload for land photos (Supabase Storage)
9. Create matching algorithm to connect land providers with guardians
10. Deploy to Vercel or similar platform
