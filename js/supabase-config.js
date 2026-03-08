/* ===== Supabase Client Config ===== */

const SUPABASE_URL = 'https://fvfernuhsehemecobqha.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2ZmVybnVoc2VoZW1lY29icWhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5ODYxNjQsImV4cCI6MjA4ODU2MjE2NH0.ILavOkmHSkLWuSaWxESTE62TLooca-2sJmJ_kApyXUc';

const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default _supabase;
