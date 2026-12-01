-- PostgreSQL / Supabase Schema for Nahom Eshetu Portfolio
-- Run this in Supabase SQL Editor if you want to provision tables manually
-- (Note: server/db.js also executes CREATE TABLE IF NOT EXISTS automatically)

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  availability_text TEXT DEFAULT 'OPEN TO OPPORTUNITIES',
  is_available BOOLEAN DEFAULT TRUE,
  location TEXT DEFAULT 'Ethiopia',
  hero_intro TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  education TEXT DEFAULT '',
  interests TEXT DEFAULT '',
  career_goals TEXT DEFAULT '',
  years_experience TEXT DEFAULT '1+',
  completed_projects_override INTEGER,
  profile_photo_url TEXT DEFAULT '',
  cv_url TEXT DEFAULT '',
  cv_filename TEXT DEFAULT '',
  cv_updated_at TEXT DEFAULT '',
  email TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  organization TEXT NOT NULL,
  position TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Full-time',
  start_date TEXT NOT NULL,
  end_date TEXT DEFAULT '',
  is_current BOOLEAN DEFAULT FALSE,
  description TEXT DEFAULT '',
  responsibilities TEXT DEFAULT '[]',
  technologies TEXT DEFAULT '[]',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  icon TEXT DEFAULT 'code',
  proficiency INTEGER DEFAULT 80,
  level_label TEXT DEFAULT 'Proficient',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Web',
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  technologies TEXT DEFAULT '[]',
  live_url TEXT DEFAULT '',
  github_url TEXT DEFAULT '',
  is_featured BOOLEAN DEFAULT FALSE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certificates (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issue_date TEXT DEFAULT '',
  credential_url TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT DEFAULT '',
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
