-- RentAsst AI Smart Asset Capture Database Schema
-- Designed for PostgreSQL / SQLite compatibility

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user', -- 'admin', 'auditor', 'user'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table tracking individual video upload or live recording capture batches
CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id),
    name VARCHAR(100) NOT NULL,
    video_source VARCHAR(20) NOT NULL, -- 'live' or 'upload'
    status VARCHAR(20) DEFAULT 'Processing', -- 'Processing', 'Completed', 'Error'
    total_assets INTEGER DEFAULT 0,
    completed_assets INTEGER DEFAULT 0,
    processing_time_sec INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assets table tracking detailed assets extracted or added
CREATE TABLE IF NOT EXISTS assets (
    id VARCHAR(50) PRIMARY KEY,
    session_id VARCHAR(50) REFERENCES sessions(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    quantity INTEGER DEFAULT 1,
    rental_price DECIMAL(12, 2) DEFAULT 0.00,
    purity VARCHAR(50),      -- e.g. '22 Karat', '99.9%'
    weight VARCHAR(50),      -- e.g. '48 grams', '1.5 kg'
    condition VARCHAR(50),   -- 'New', 'Good', 'Fair', 'Poor'
    description TEXT,
    color VARCHAR(50),
    material VARCHAR(100),
    sku VARCHAR(100),
    best_frame VARCHAR(255),  -- Linked keyframe filename or URL
    transcript_context TEXT, -- Text context spoken by user
    confidence DECIMAL(5, 2) DEFAULT 0.00, -- Confidence score percentage (e.g. 92.50)
    status VARCHAR(20) DEFAULT 'Pending',  -- 'Completed', 'Missing Fields', 'Approved'
    missing_fields TEXT,     -- Comma-separated list of missing required fields
    custom_fields TEXT,      -- JSON-string representing unlimited custom fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs table for SaaS security track record
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50),
    action VARCHAR(100) NOT NULL, -- e.g., 'CREATE_SESSION', 'APPROVE_ASSET', 'EXPORT_EXCEL'
    target_table VARCHAR(50),
    target_id VARCHAR(50),
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for scalable searching & filtering
CREATE INDEX IF NOT EXISTS idx_assets_session ON assets(session_id);
CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
