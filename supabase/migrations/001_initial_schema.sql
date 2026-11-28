-- =============================================================================
-- Migration 001: Initial Schema for Student Internship Management System
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles (Linked 1:1 to auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    mobile TEXT,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. students (Core student academic, personal, and internship record)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,

    -- Personal Information
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    mobile TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IS NULL OR gender IN ('Male', 'Female', 'Non-Binary', 'Prefer not to say')),
    city TEXT,
    state TEXT,
    address TEXT,

    -- College Information
    enrollment_number TEXT NOT NULL UNIQUE,
    college_name TEXT NOT NULL,
    university_name TEXT NOT NULL,
    degree TEXT NOT NULL,
    branch TEXT NOT NULL,
    current_academic_year TEXT,
    current_semester INTEGER NOT NULL CHECK (current_semester BETWEEN 1 AND 12),
    graduation_year INTEGER NOT NULL CHECK (graduation_year BETWEEN 2000 AND 2040),

    -- Academic Performance
    percentage_10th NUMERIC(5,2) NOT NULL CHECK (percentage_10th BETWEEN 0 AND 100),
    percentage_12th NUMERIC(5,2) CHECK (percentage_12th IS NULL OR (percentage_12th BETWEEN 0 AND 100)),
    diploma_percentage NUMERIC(5,2) CHECK (diploma_percentage IS NULL OR (diploma_percentage BETWEEN 0 AND 100)),
    cgpa_scale INTEGER NOT NULL DEFAULT 10 CHECK (cgpa_scale IN (4, 10)),
    current_cgpa NUMERIC(4,2) NOT NULL CHECK (current_cgpa >= 0 AND current_cgpa <= cgpa_scale),
    number_of_backlogs INTEGER NOT NULL DEFAULT 0 CHECK (number_of_backlogs >= 0),
    active_backlogs INTEGER NOT NULL DEFAULT 0 CHECK (active_backlogs >= 0 AND active_backlogs <= number_of_backlogs),

    -- Projects & Experience Summary
    has_projects BOOLEAN NOT NULL DEFAULT FALSE,
    number_of_projects INTEGER NOT NULL DEFAULT 0 CHECK (number_of_projects >= 0),
    is_fresher BOOLEAN NOT NULL DEFAULT TRUE,
    previous_internship BOOLEAN NOT NULL DEFAULT FALSE,
    previous_work_experience BOOLEAN NOT NULL DEFAULT FALSE,

    -- Internship Status & Primary Segregation Columns
    internship_status TEXT NOT NULL CHECK (
        internship_status IN (
            'Looking for Internship',
            'Already Placed',
            'Currently Doing Internship',
            'Completed Internship',
            'Not Interested Currently'
        )
    ),
    preferred_domain TEXT,
    preferred_location TEXT,
    preferred_work_mode TEXT CHECK (
        preferred_work_mode IS NULL OR preferred_work_mode IN ('Remote', 'On-site', 'Hybrid')
    ),
    expected_stipend NUMERIC(10,2) CHECK (expected_stipend IS NULL OR expected_stipend >= 0),

    -- Active / Placed / Completed Internship Summary Columns
    active_company_name TEXT,
    active_internship_role TEXT,
    active_internship_domain TEXT,
    active_stipend NUMERIC(10,2) CHECK (active_stipend IS NULL OR active_stipend >= 0),
    active_duration TEXT,
    active_start_date DATE,
    active_end_date DATE,

    -- Additional Information
    resume_url TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    additional_comments TEXT,
    registration_completed BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast filtering & analytics
CREATE INDEX IF NOT EXISTS idx_students_degree ON public.students(degree);
CREATE INDEX IF NOT EXISTS idx_students_branch ON public.students(branch);
CREATE INDEX IF NOT EXISTS idx_students_college_name ON public.students(college_name);
CREATE INDEX IF NOT EXISTS idx_students_current_cgpa ON public.students(current_cgpa);
CREATE INDEX IF NOT EXISTS idx_students_graduation_year ON public.students(graduation_year);
CREATE INDEX IF NOT EXISTS idx_students_current_semester ON public.students(current_semester);
CREATE INDEX IF NOT EXISTS idx_students_internship_status ON public.students(internship_status);
CREATE INDEX IF NOT EXISTS idx_students_preferred_domain ON public.students(preferred_domain);
CREATE INDEX IF NOT EXISTS idx_students_active_domain ON public.students(active_internship_domain);
CREATE INDEX IF NOT EXISTS idx_students_city_state ON public.students(city, state);
CREATE INDEX IF NOT EXISTS idx_students_is_fresher ON public.students(is_fresher);
CREATE INDEX IF NOT EXISTS idx_students_previous_internship ON public.students(previous_internship);
CREATE INDEX IF NOT EXISTS idx_students_number_of_projects ON public.students(number_of_projects);

DROP TRIGGER IF EXISTS trg_students_updated_at ON public.students;
CREATE TRIGGER trg_students_updated_at
    BEFORE UPDATE ON public.students
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. student_projects (1:N normalized project entries)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    project_title TEXT NOT NULL,
    description TEXT NOT NULL,
    technologies TEXT[] NOT NULL DEFAULT '{}',
    github_url TEXT,
    live_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_projects_student_id ON public.student_projects(student_id);

DROP TRIGGER IF EXISTS trg_student_projects_updated_at ON public.student_projects;
CREATE TRIGGER trg_student_projects_updated_at
    BEFORE UPDATE ON public.student_projects
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. student_skills (1:N normalized programming languages, domains, tools)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    skill_name TEXT NOT NULL,
    skill_category TEXT NOT NULL CHECK (
        skill_category IN (
            'programming_language',
            'technical_domain',
            'framework',
            'database',
            'cloud',
            'other'
        )
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, skill_name, skill_category)
);

CREATE INDEX IF NOT EXISTS idx_student_skills_student_id ON public.student_skills(student_id);
CREATE INDEX IF NOT EXISTS idx_student_skills_name_cat ON public.student_skills(skill_category, skill_name);

-- -----------------------------------------------------------------------------
-- 5. internship_experiences (1:N previous, current, placed, completed roles)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.internship_experiences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    experience_type TEXT NOT NULL DEFAULT 'previous' CHECK (
        experience_type IN ('previous', 'placed', 'current', 'completed')
    ),
    company_name TEXT NOT NULL,
    role TEXT NOT NULL,
    domain TEXT,
    stipend NUMERIC(10,2) CHECK (stipend IS NULL OR stipend >= 0),
    duration TEXT,
    start_date DATE,
    end_date DATE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internship_experiences_student_id ON public.internship_experiences(student_id);
CREATE INDEX IF NOT EXISTS idx_internship_experiences_domain ON public.internship_experiences(domain);

DROP TRIGGER IF EXISTS trg_internship_experiences_updated_at ON public.internship_experiences;
CREATE TRIGGER trg_internship_experiences_updated_at
    BEFORE UPDATE ON public.internship_experiences
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. internship_preferences (1:1 detailed preferences when Looking for Internship)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.internship_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL UNIQUE REFERENCES public.students(id) ON DELETE CASCADE,
    preferred_domain TEXT,
    preferred_location TEXT,
    duration TEXT,
    work_mode TEXT CHECK (work_mode IS NULL OR work_mode IN ('Remote', 'On-site', 'Hybrid')),
    expected_stipend NUMERIC(10,2) CHECK (expected_stipend IS NULL OR expected_stipend >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_internship_preferences_student_id ON public.internship_preferences(student_id);
CREATE INDEX IF NOT EXISTS idx_internship_preferences_work_mode ON public.internship_preferences(work_mode);

DROP TRIGGER IF EXISTS trg_internship_preferences_updated_at ON public.internship_preferences;
CREATE TRIGGER trg_internship_preferences_updated_at
    BEFORE UPDATE ON public.internship_preferences
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
