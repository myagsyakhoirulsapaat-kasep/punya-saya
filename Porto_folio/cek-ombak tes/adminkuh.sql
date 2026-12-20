-- =============================================
-- 1. TABEL FEEDBACK (Kritik & Saran)
-- =============================================
CREATE TABLE public.feedbacks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    message TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.feedbacks
    ADD CONSTRAINT feedback_name_length CHECK (char_length(name) BETWEEN 1 AND 60),
    ADD CONSTRAINT feedback_message_length CHECK (char_length(message) BETWEEN 1 AND 500);

-- Mengaktifkan Row Level Security (RLS) - WAJIB untuk keamanan
ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;

-- Email feedback tidak boleh dibaca melalui API publik
REVOKE SELECT ON TABLE public.feedbacks FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, name, message, rating, created_at)
ON TABLE public.feedbacks TO anon, authenticated;

-- Kebijakan 1: Siapa saja (pengunjung) boleh MENAMBAH feedback
DROP POLICY IF EXISTS "Pengunjung bisa insert feedback" ON public.feedbacks;
CREATE POLICY "Pengunjung bisa insert feedback"
ON public.feedbacks FOR INSERT 
WITH CHECK (
    char_length(trim(name)) BETWEEN 1 AND 60
    AND char_length(trim(message)) BETWEEN 1 AND 500
    AND rating BETWEEN 1 AND 5
);

-- Kebijakan 2: Siapa saja boleh MELIHAT feedback (biar tampil di web)
CREATE POLICY "Pengunjung bisa lihat feedback" 
ON public.feedbacks FOR SELECT 
USING (true);

-- Kebijakan 3: HANYA KAMU (admin login) yang bisa HAPUS/EDIT feedback
-- (Sementara kita blokir hapus dari publik biar aman)
DROP POLICY IF EXISTS "Hanya admin yang bisa hapus" ON public.feedbacks;
CREATE POLICY "Hanya admin yang bisa hapus"
ON public.feedbacks FOR DELETE 
USING (
    auth.role() = 'authenticated'
    AND lower(auth.jwt() ->> 'email') = 'myagsyakhoirulsapaat@gmail.com'
);


-- =============================================
-- 2. TABEL PROJECTS (Opsional - Buat Nanti)
-- =============================================
CREATE TABLE public.projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT,
    image_url TEXT,
    link_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publik bisa lihat projects" ON public.projects FOR SELECT USING (true);


-- =============================================
-- 3. TABEL CERTIFICATES (Opsional - Buat Nanti)
-- =============================================
CREATE TABLE public.certificates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publik bisa lihat certificates" ON public.certificates FOR SELECT USING (true);