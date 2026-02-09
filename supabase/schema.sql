-- ================================================
-- JIJI LEARNING PLATFORM - DATABASE SCHEMA
-- ================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- PROFILES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'learner' CHECK (role IN ('learner', 'educator', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- RLS for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ================================================
-- RESOURCES TABLE (PPT & Videos)
-- ================================================
CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('ppt', 'video', 'pdf', 'other')),
  topic TEXT NOT NULL,
  tags TEXT[],
  file_url TEXT,
  storage_path TEXT,
  thumbnail_url TEXT,
  duration_seconds INTEGER, -- for videos
  page_count INTEGER, -- for presentations/PDFs
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  is_public BOOLEAN DEFAULT true,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX idx_resources_topic ON resources(topic);
CREATE INDEX idx_resources_type ON resources(type);
CREATE INDEX idx_resources_tags ON resources USING GIN(tags);
CREATE INDEX idx_resources_created_at ON resources(created_at DESC);

-- RLS for resources
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

-- Anyone can view public resources
CREATE POLICY "Anyone can view public resources"
  ON resources FOR SELECT
  USING (is_public = true OR auth.uid() = created_by);

-- Authenticated users can create resources
CREATE POLICY "Authenticated users can create resources"
  ON resources FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Users can update their own resources
CREATE POLICY "Users can update own resources"
  ON resources FOR UPDATE
  USING (auth.uid() = created_by);

-- Users can delete their own resources
CREATE POLICY "Users can delete own resources"
  ON resources FOR DELETE
  USING (auth.uid() = created_by);

-- ================================================
-- QUERIES TABLE (User Questions)
-- ================================================
CREATE TABLE IF NOT EXISTS queries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  response_text TEXT,
  matched_resources UUID[],
  session_id TEXT,
  ip_address INET,
  user_agent TEXT,
  response_time_ms INTEGER,
  was_successful BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_queries_user_id ON queries(user_id);
CREATE INDEX idx_queries_created_at ON queries(created_at DESC);
CREATE INDEX idx_queries_session_id ON queries(session_id);

-- RLS for queries
ALTER TABLE queries ENABLE ROW LEVEL SECURITY;

-- Users can view their own queries
CREATE POLICY "Users can view own queries"
  ON queries FOR SELECT
  USING (auth.uid() IN (SELECT user_id FROM profiles WHERE id = queries.user_id));

-- Authenticated users can insert queries
CREATE POLICY "Authenticated users can insert queries"
  ON queries FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ================================================
-- QUERY FEEDBACK TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS query_feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query_id UUID REFERENCES queries(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  feedback_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(query_id, user_id)
);

-- RLS for feedback
ALTER TABLE query_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own feedback"
  ON query_feedback FOR INSERT
  WITH CHECK (auth.uid() IN (SELECT user_id FROM profiles WHERE id = query_feedback.user_id));

CREATE POLICY "Users can view own feedback"
  ON query_feedback FOR SELECT
  USING (auth.uid() IN (SELECT user_id FROM profiles WHERE id = query_feedback.user_id));

-- ================================================
-- SAMPLE DATA
-- ================================================

-- Insert sample profile (for testing without auth)
INSERT INTO profiles (id, email, full_name, role) 
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'demo@jiji.com', 'Demo User', 'learner')
ON CONFLICT (email) DO NOTHING;

-- Insert sample resources
INSERT INTO resources (title, description, type, topic, tags, file_url, is_public) 
VALUES 
  (
    'Introduction to RAG (Retrieval-Augmented Generation)',
    'Comprehensive presentation covering RAG fundamentals, architecture, and use cases',
    'ppt',
    'RAG',
    ARRAY['AI', 'RAG', 'LLM', 'Information Retrieval'],
    'https://example.com/sample-resources/rag-intro.pptx',
    true
  ),
  (
    'RAG Explained - Video Tutorial',
    'A 15-minute video explaining how RAG systems work with practical examples',
    'video',
    'RAG',
    ARRAY['AI', 'RAG', 'Tutorial', 'Machine Learning'],
    'https://example.com/sample-resources/rag-video.mp4',
    true
  ),
  (
    'Vector Databases for RAG',
    'Deep dive into vector databases and their role in RAG systems',
    'ppt',
    'Vector Databases',
    ARRAY['RAG', 'Databases', 'Embeddings', 'Vector Search'],
    'https://example.com/sample-resources/vector-db.pptx',
    true
  ),
  (
    'Building Your First RAG Application',
    'Step-by-step video guide to building a RAG application',
    'video',
    'RAG',
    ARRAY['RAG', 'Tutorial', 'Hands-on', 'Development'],
    'https://example.com/sample-resources/rag-build.mp4',
    true
  ),
  (
    'Natural Language Processing Basics',
    'Foundational concepts in NLP for beginners',
    'ppt',
    'NLP',
    ARRAY['NLP', 'AI', 'Fundamentals', 'Text Processing'],
    'https://example.com/sample-resources/nlp-basics.pptx',
    true
  ),
  (
    'Understanding Transformers',
    'Video explaining transformer architecture and attention mechanisms',
    'video',
    'Transformers',
    ARRAY['AI', 'Deep Learning', 'Transformers', 'Attention'],
    'https://example.com/sample-resources/transformers.mp4',
    true
  )
ON CONFLICT DO NOTHING;

-- ================================================
-- FUNCTIONS
-- ================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_resources_updated_at
  BEFORE UPDATE ON resources
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to increment resource view count
CREATE OR REPLACE FUNCTION increment_resource_views(resource_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE resources 
  SET view_count = view_count + 1 
  WHERE id = resource_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================
-- STORAGE BUCKETS
-- ================================================

-- Note: These need to be created via Supabase Dashboard or API
-- This is for documentation purposes

-- CREATE BUCKET: learning-resources
-- Allowed MIME types: 
--   - application/pdf
--   - application/vnd.ms-powerpoint
--   - application/vnd.openxmlformats-officedocument.presentationml.presentation
--   - video/mp4
--   - video/webm

-- Storage policies would be:
-- 1. Public read access for public resources
-- 2. Authenticated upload
-- 3. Owner can delete their own files

COMMENT ON TABLE profiles IS 'User profiles linked to auth.users';
COMMENT ON TABLE resources IS 'Learning resources (presentations, videos, etc.)';
COMMENT ON TABLE queries IS 'User queries and responses for analytics';
COMMENT ON TABLE query_feedback IS 'User feedback on query responses';