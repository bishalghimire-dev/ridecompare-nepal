-- RideCompare Phase 2 Database Schema
-- PostgreSQL

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid VARCHAR(128) UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  display_name VARCHAR(100),
  phone VARCHAR(30),
  profile_image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comparison_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  pickup_lat DECIMAL(10, 8) NOT NULL,
  pickup_lng DECIMAL(11, 8) NOT NULL,
  pickup_address TEXT NOT NULL,
  destination_lat DECIMAL(10, 8) NOT NULL,
  destination_lng DECIMAL(11, 8) NOT NULL,
  destination_address TEXT NOT NULL,
  ride_type VARCHAR(20) NOT NULL DEFAULT 'car',
  estimated_distance_km DECIMAL(6, 2) NOT NULL,
  estimated_duration_min INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fare_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comparison_id UUID NOT NULL REFERENCES comparison_history(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,
  provider_ride_type VARCHAR(50) NOT NULL,
  fare_amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'NPR',
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  estimated_distance_km DECIMAL(6, 2),
  estimated_duration_min INTEGER,
  estimated_pickup_time_min INTEGER,
  provider_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_comparison_history_user_id ON comparison_history(user_id);
CREATE INDEX IF NOT EXISTS idx_comparison_history_created_at ON comparison_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fare_quotes_comparison_id ON fare_quotes(comparison_id);
CREATE INDEX IF NOT EXISTS idx_fare_quotes_provider ON fare_quotes(provider);
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);
