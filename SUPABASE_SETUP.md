# Supabase Setup Guide for Bird Oasis

This guide will help you set up Supabase for the Bird Oasis application.

## Step 1: Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - **Name**: Bird Oasis
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users (India - Mumbai recommended for Indian audience)
4. Click "Create new project"
5. Wait for the project to be created (takes ~2 minutes)

## Step 2: Run the Database Schema

1. In your Supabase project dashboard, go to the **SQL Editor** (left sidebar)
2. Click "New query"
3. Copy the entire contents of `supabase-schema.sql`
4. Paste it into the SQL editor
5. Click "Run" or press `Cmd/Ctrl + Enter`
6. You should see "Success. No rows returned" - this means the schema was created!

## Step 3: Get Your API Keys

1. Go to **Project Settings** (gear icon in left sidebar)
2. Click on **API** in the settings menu
3. You'll see two important values:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public key**: A long string starting with `eyJ...`

## Step 4: Update Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` and add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. Keep your Google Maps API key as well:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
   ```

## Step 5: Verify the Setup

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Try submitting a form on the website
3. Go to **Table Editor** in Supabase dashboard
4. Check the `land_providers`, `forest_guardians`, or `nature_seekers` table
5. You should see your submission!

## Step 5.5: Create an Admin User

1. Generate a bcrypt hash for the password you want to use:
   ```bash
   node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('your-password', 10));"
   ```
2. Insert the admin row via the Supabase SQL editor:
   ```sql
   INSERT INTO admin_users (email, password_hash)
   VALUES ('admin@birdoasis.in', '$2a$10$yourHashedPasswordHere');
   ```
3. Use that email + password on `/bird-oasis-admin` to access the dashboard.

## Step 6: View the Dashboard

1. Navigate to `http://localhost:3000/bird-oasis-admin`
2. Sign in with an email + password stored in the `admin_users` table
3. You should see all submissions organized in tables
4. Stats will update in real-time as new submissions come in

## Database Tables

Your Supabase database includes:

### Main Tables
- **land_providers** - Land owners who want to turn their land into Bird Oasiss
- **forest_guardians** - Volunteers who will care for the forests
- **nature_seekers** - People looking to live near Bird Oasiss
- **bird_forest_locations** - All Bird Oasis sites across India
- **email_subscribers** - Newsletter subscribers
- **admin_users** - Approved Bird Oasis admins with hashed passwords

### Key Features
- ✅ Automatic timestamps (`created_at`, `updated_at`)
- ✅ Unique reference IDs for each submission
- ✅ Row Level Security (RLS) enabled
- ✅ Public insert access for forms
- ✅ Indexes for better performance
- ✅ Data validation with CHECK constraints

## Troubleshooting

### "Failed to submit form"
- Check that your Supabase URL and anon key are correct in `.env.local`
- Verify the database schema was run successfully
- Check the browser console for detailed error messages

### "No rows in dashboard"
- Make sure you've submitted some test data through the forms
- Check that RLS policies are set up correctly
- Try refreshing the page

### "Map not showing locations"
- Verify bird_forest_locations table has data
- Check that the SQL insert statements ran successfully
- Look for errors in the browser console

## Security Notes

1. **Never commit** `.env.local` to git - it's already in `.gitignore`
2. The **anon key is safe** to expose in frontend code (it's public)
3. For admin operations, you'll need to set up Supabase Auth later
4. RLS policies ensure users can only insert, not read others' private data

## Next Steps

1. **Add Authentication**: Set up Supabase Auth for admin dashboard access
2. **Email Notifications**: Configure email triggers when new submissions arrive
3. **File Upload**: Allow users to upload photos of their land
4. **Matching Algorithm**: Create functions to match land providers with guardians
5. **Analytics**: Track conversion rates and user behavior

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [Next.js + Supabase Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
