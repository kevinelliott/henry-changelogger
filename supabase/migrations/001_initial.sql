-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Orgs table
CREATE TABLE orgs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for orgs
ALTER TABLE orgs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own org" ON orgs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own org" ON orgs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own org" ON orgs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Public can read orgs by slug" ON orgs FOR SELECT USING (true);

-- Changelog entries table
CREATE TABLE changelog_entries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL CHECK (type IN ('new', 'improved', 'fixed', 'breaking')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for changelog_entries
ALTER TABLE changelog_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Org owners can manage entries" ON changelog_entries
  USING (org_id IN (SELECT id FROM orgs WHERE user_id = auth.uid()));
CREATE POLICY "Public can read published entries" ON changelog_entries
  FOR SELECT USING (status = 'published');

-- Subscribers table
CREATE TABLE subscribers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  confirmed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(org_id, email)
);

-- RLS for subscribers
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Org owners can view subscribers" ON subscribers
  FOR SELECT USING (org_id IN (SELECT id FROM orgs WHERE user_id = auth.uid()));
CREATE POLICY "Anyone can subscribe" ON subscribers FOR INSERT WITH CHECK (true);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_changelog_entries_updated_at
  BEFORE UPDATE ON changelog_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
