# Krishna Dental Care - Full-Stack Clinic System

This project is a production-ready clinic management system built with Vanilla JS, Supabase, and Vercel.

## Features
- **Public Booking**: Patients can book appointments without login.
- **Admin Dashboard**: Secure access to manage appointments and clinic availability.
- **Auth & Security**: Handled via Supabase Auth and Row Level Security (RLS).
- **Free Deployment**: Optimized for Vercel's free tier.

## Setup Instructions

### 1. Supabase Setup
1. Create a new project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** and run the contents of `supabase_schema.sql`.
3. Go to **Project Settings > API** and copy:
   - `Project URL`
   - `anon` public key
4. Paste these into `js/supabase-config.js`.

### 2. Admin User Creation
1. In Supabase, go to **Authentication > Users**.
2. Click **Add User** and create an admin email/password.
3. This user will now have access to the `/admin` portal.

### 3. Localization
- The system defaults to `en-IN` (Indian English) for date formats. Adjust `js/admin.js` if needed.

## Local Development
Since this project uses ES Modules, you need a local server.
- If you have Python: `python -m http.server`
- Or use VS Code "Live Server" extension.

## Deployment to Vercel
1. Push this code to a GitHub repository.
2. Connect the repository to [Vercel](https://vercel.com).
3. Vercel will automatically detect the static project and deploy it.
4. (Optional) Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` as environment variables if you refactor the config to use `process.env`.
