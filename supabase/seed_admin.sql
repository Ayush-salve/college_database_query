-- =============================================================================
-- Protected Admin Promotion Script (Run manually in Supabase SQL Editor)
-- =============================================================================
-- 1. First create the admin user in Supabase Dashboard -> Authentication -> Users
--    (or run `npm run seed:admin` with SUPABASE_SERVICE_ROLE_KEY configured).
-- 2. Then execute this SQL replacing the email below with your administrator email.

INSERT INTO public.profiles (id, full_name, email, role)
SELECT
    u.id,
    COALESCE(u.raw_user_meta_data ->> 'full_name', 'Placement Administrator'),
    u.email,
    'admin'
FROM auth.users u
WHERE u.email = 'admin@college.edu'
ON CONFLICT (id) DO UPDATE
SET role = 'admin',
    updated_at = NOW();
