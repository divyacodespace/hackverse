const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = 'https://oxyipnzzkfruabgqoagu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94eWlwbnp6a2ZydWFiZ3FvYWd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NTQyNTAsImV4cCI6MjA3NDQzMDI1MH0.OTt1aWLm97GOm-kgNMXGmUrINJrQXV7dntvDRtSoDkw';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94eWlwbnp6a2ZydWFiZ3FvYWd1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODg1NDI1MCwiZXhwIjoyMDc0NDMwMjUwfQ.mxoCxc8t8ei22gkAZizVYJ5ZIlgaoglIIxZrF84_Eyw';

// Create Supabase client for public operations
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Create Supabase client for admin operations (server-side only)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

module.exports = {
  supabase,
  supabaseAdmin,
  supabaseUrl,
  supabaseAnonKey,
  supabaseServiceKey
};





