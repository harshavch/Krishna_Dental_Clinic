-- =============================================
-- Supabase Schema for Krishna Dental Care
-- Run this in the Supabase SQL Editor
-- =============================================

-- 1. Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Blocked Dates Table
CREATE TABLE IF NOT EXISTS blocked_dates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  blocked_date DATE NOT NULL UNIQUE,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Row Level Security (RLS)
-- Enable RLS
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;

-- Appointments: Allow all operations for anon users (public booking + admin dashboard)
CREATE POLICY "Allow public insert" ON appointments FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow public select" ON appointments FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public update" ON appointments FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete" ON appointments FOR DELETE TO anon USING (true);

-- Blocked Dates: Allow all operations for anon users
CREATE POLICY "Allow public select blocked" ON blocked_dates FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public insert blocked" ON blocked_dates FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow public delete blocked" ON blocked_dates FOR DELETE TO anon USING (true);
