# Supabase Setup Guide — Uma Hand Embroidery

The website works out of the box in **Local Gift Preview Mode** (with real Web Crypto E2EE vault encryption and local persistence in the browser). To connect it to a live open-source Supabase backend (PostgreSQL + Auth + Storage):

## 1. Create a Free Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)

## 2. Run the Database & Storage Schema
1. Open **SQL Editor** in your Supabase Dashboard.
2. Copy and paste the contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Click **Run**. This creates:
   - `public.studio_owners` (single-artist RLS allowlist)
   - `public.hoops` (public read, owner write)
   - `public.encrypted_notes` (owner-only zero-knowledge vault: `ciphertext`, `iv`, `salt`, `created_at`)
   - `public.custom_inquiries` (public insert, owner read/update/delete)
   - `hoop-photos` public Storage bucket (public read, owner write)

## 3. Add the Artist's Login Account
1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter Uma's email and a strong password, and check **Auto Confirm User**.
3. Run this query in **SQL Editor** (replace with her email):
   ```sql
   insert into public.studio_owners (user_id)
   select id from auth.users where email = 'uma@example.com'
   on conflict (user_id) do nothing;
   ```
4. *(Recommended)* Go to **Authentication → Sign In / Providers → Email** and disable **Allow new users to sign up** so only her account can log in.

## 4. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_INSTAGRAM_HANDLE=uma_hand_embroidery1628
VITE_WHATSAPP_NUMBER=91XXXXXXXXXX
```

Restart `npm run dev` (or redeploy with those environment variables on Vercel / Netlify / Cloudflare Pages).

