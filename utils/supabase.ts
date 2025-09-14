import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase client, passing the URL and anon key directly
// to the createClient function. This ensures the credentials are always
// available at the moment of initialization, preventing errors related to
// missing environment variables in a browser context.
export const supabase = createClient(
  'https://fgidgwlhavmasffwilnz.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnaWRnd2xoYXZtYXNmZndpbG56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3MTc1MDksImV4cCI6MjA3MjI5MzUwOX0._eRUSjMoHxV5tu8_GotY-uLzagp-y6I8BjfbS1pr5Ec'
);
