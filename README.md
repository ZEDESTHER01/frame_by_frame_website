# FRAME BY FRAME — MIL Photography Gallery

A cinematic black-and-gold photography gallery for Luke Del Rosario's Media and Information Literacy performance task. It has six shot categories and exactly two image frames per category (12 total).

## Important
This is a deployable website project, not a hosted website yet. To make online owner-only uploads work, connect it to your own Supabase project and deploy it (for example, on Vercel). Never put a Supabase service-role key in the website.

## Setup
1. Create a project at https://supabase.com.
2. In Supabase Authentication > Providers, enable Email. Disable public sign-ups. Create your own user manually in Authentication > Users.
3. Copy the user's UUID. Open `supabase/schema.sql`, replace every `OWNER_USER_UUID` with that UUID, and run the SQL in Supabase SQL Editor.
4. In Project Settings > API, copy the Project URL and anon/public key.
5. Copy `.env.local.example` to `.env.local` and fill in the URL and anon key.
6. Install Node.js 20+; in this folder run:
   - `npm install`
   - `npm run dev`
   Open http://localhost:3000 to test.
7. Deploy the project to Vercel. Add the same two environment variables in Vercel Project Settings > Environment Variables, then redeploy.

## Owner-only upload security
- Visitors can view photos.
- Only the exact Supabase user UUID configured in the SQL policies can upload, replace, or delete photos.
- Public registration must remain disabled. Create the owner account yourself in Supabase.
- The website uses the anon/public key only. Do not use or expose the service-role key.

## Features
- Six shot types; two slots each.
- Owner login panel, upload and remove controls.
- Click-to-view image lightbox.
- Cinematic black-and-gold design and MIL task attribution.
