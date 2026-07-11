-- Database Schema for AI-Powered Adaptive Career Copilot Platform

-- Drop tables if they exist (for easy re-initialization if needed)
DROP TABLE IF EXISTS roadmaps;
DROP TABLE IF EXISTS resume_analysis;
DROP TABLE IF EXISTS interview_history;
DROP TABLE IF EXISTS users;

-- Create Users Table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ROLE_USER',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Interview History Table
CREATE TABLE interview_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    job_role VARCHAR(50) NOT NULL,
    questions_answers TEXT NOT NULL, -- Stored as a JSON string
    overall_score INT NOT NULL,
    overall_feedback TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_interview_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Resume Analysis Table
CREATE TABLE resume_analysis (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    resume_name VARCHAR(255) NOT NULL,
    ats_score INT NOT NULL,
    strengths TEXT NOT NULL, -- Stored as JSON array or text
    missing_skills TEXT NOT NULL, -- Stored as JSON array
    improvement_suggestions TEXT NOT NULL, -- Stored as JSON array
    extracted_text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Roadmaps Table
CREATE TABLE roadmaps (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    goal VARCHAR(255) NOT NULL,
    roadmap_data TEXT NOT NULL, -- Stored as a JSON string
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_roadmap_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexing for performance
CREATE INDEX idx_interview_user ON interview_history(user_id);
CREATE INDEX idx_resume_user ON resume_analysis(user_id);
CREATE INDEX idx_roadmap_user ON roadmaps(user_id);
