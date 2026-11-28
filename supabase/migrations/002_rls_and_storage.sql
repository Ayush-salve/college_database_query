-- =============================================================================
-- Migration 002: Row Level Security (RLS), Role Guards, and Storage Policies
-- =============================================================================

-- Security definer helper to check admin role without RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'
    );
$$;

-- Helper to verify student ownership
CREATE OR REPLACE FUNCTION public.owns_student(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.students
        WHERE id = target_student_id
          AND profile_id = auth.uid()
    );
$$;

-- Trigger preventing non-admin users from escalating their own role
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
            RAISE EXCEPTION 'Only administrators can modify user roles';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_role_escalation
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_preferences ENABLE ROW LEVEL SECURITY;

-- Grant Data API table privileges (RLS enforces row-level access)
GRANT USAGE ON SCHEMA public TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.profiles,
    public.students,
    public.student_projects,
    public.student_skills,
    public.internship_experiences,
    public.internship_preferences
TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.students,
    public.student_projects,
    public.student_skills,
    public.internship_experiences,
    public.internship_preferences
TO authenticated;

-- -----------------------------------------------------------------------------
-- profiles policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (id = auth.uid() OR public.is_admin())
    WITH CHECK (
        (id = auth.uid() AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
        OR public.is_admin()
    );

DROP POLICY IF EXISTS "Users can insert own student profile" ON public.profiles;
CREATE POLICY "Users can insert own student profile"
    ON public.profiles FOR INSERT
    WITH CHECK ((id = auth.uid() AND role = 'student') OR public.is_admin());

-- -----------------------------------------------------------------------------
-- students policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Students view own record and admins view all" ON public.students;
CREATE POLICY "Students view own record and admins view all"
    ON public.students FOR SELECT
    USING (profile_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Students insert own record and admins insert any" ON public.students;
CREATE POLICY "Students insert own record and admins insert any"
    ON public.students FOR INSERT
    WITH CHECK (profile_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Students update own record and admins update any" ON public.students;
CREATE POLICY "Students update own record and admins update any"
    ON public.students FOR UPDATE
    USING (profile_id = auth.uid() OR public.is_admin())
    WITH CHECK (profile_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete student records" ON public.students;
CREATE POLICY "Only admins can delete student records"
    ON public.students FOR DELETE
    USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- Child table policies (projects, skills, experiences, preferences)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Own or admin select projects" ON public.student_projects;
CREATE POLICY "Own or admin select projects"
    ON public.student_projects FOR SELECT
    USING (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin manage projects" ON public.student_projects;
CREATE POLICY "Own or admin manage projects"
    ON public.student_projects FOR ALL
    USING (public.owns_student(student_id) OR public.is_admin())
    WITH CHECK (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin select skills" ON public.student_skills;
CREATE POLICY "Own or admin select skills"
    ON public.student_skills FOR SELECT
    USING (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin manage skills" ON public.student_skills;
CREATE POLICY "Own or admin manage skills"
    ON public.student_skills FOR ALL
    USING (public.owns_student(student_id) OR public.is_admin())
    WITH CHECK (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin select experiences" ON public.internship_experiences;
CREATE POLICY "Own or admin select experiences"
    ON public.internship_experiences FOR SELECT
    USING (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin manage experiences" ON public.internship_experiences;
CREATE POLICY "Own or admin manage experiences"
    ON public.internship_experiences FOR ALL
    USING (public.owns_student(student_id) OR public.is_admin())
    WITH CHECK (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin select preferences" ON public.internship_preferences;
CREATE POLICY "Own or admin select preferences"
    ON public.internship_preferences FOR SELECT
    USING (public.owns_student(student_id) OR public.is_admin());

DROP POLICY IF EXISTS "Own or admin manage preferences" ON public.internship_preferences;
CREATE POLICY "Own or admin manage preferences"
    ON public.internship_preferences FOR ALL
    USING (public.owns_student(student_id) OR public.is_admin())
    WITH CHECK (public.owns_student(student_id) OR public.is_admin());

-- -----------------------------------------------------------------------------
-- Supabase Storage: Private 'resumes' bucket + RLS
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'resumes',
    'resumes',
    false,
    5242880,
    ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Students upload own resume" ON storage.objects;
CREATE POLICY "Students upload own resume"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'resumes'
        AND auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Students update own resume" ON storage.objects;
CREATE POLICY "Students update own resume"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'resumes'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Students delete own resume" ON storage.objects;
CREATE POLICY "Students delete own resume"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'resumes'
        AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
    );

DROP POLICY IF EXISTS "Students view own resume and admins view all resumes" ON storage.objects;
CREATE POLICY "Students view own resume and admins view all resumes"
    ON storage.objects FOR SELECT
    USING (
        bucket_id = 'resumes'
        AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
    );
