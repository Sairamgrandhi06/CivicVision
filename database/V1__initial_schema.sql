-- V1__initial_schema.sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ENUM TYPES
CREATE TYPE user_role_enum AS ENUM ('ROLE_CITIZEN', 'ROLE_FIELD_OFFICER', 'ROLE_SUPERVISOR', 'ROLE_ADMIN');
CREATE TYPE complaint_category_enum AS ENUM ('POTHOLE', 'GARBAGE_ACCUMULATION', 'BROKEN_STREETLIGHT', 'WATER_LEAKAGE', 'OPEN_DRAIN');
CREATE TYPE complaint_severity_enum AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE complaint_status_enum AS ENUM ('SUBMITTED', 'TRIAGED', 'ASSIGNED', 'IN_PROGRESS', 'WORK_PAUSED', 'FIELD_VISIT', 'RESOLVED', 'REJECTED', 'CLOSED');
CREATE TYPE department_code_enum AS ENUM ('ROADS', 'WATER', 'LIGHTING', 'SANITATION', 'DRAINAGE');
CREATE TYPE notification_type_enum AS ENUM ('EMAIL', 'SMS', 'PUSH', 'IN_APP');

-- USERS TABLE
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- USER ROLES TABLE
CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role user_role_enum NOT NULL,
    PRIMARY KEY (user_id, role)
);

-- DEPARTMENTS TABLE
CREATE TABLE departments (
    id BIGSERIAL PRIMARY KEY,
    code department_code_enum NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    contact_email VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- WARDS TABLE
CREATE TABLE wards (
    id BIGSERIAL PRIMARY KEY,
    ward_number INT NOT NULL UNIQUE,
    ward_name VARCHAR(255) NOT NULL,
    boundary GEOMETRY(MultiPolygon, 4326),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- OFFICERS TABLE
CREATE TABLE officers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    department_id BIGINT REFERENCES departments(id),
    ward_id BIGINT REFERENCES wards(id),
    badge_number VARCHAR(100) NOT NULL UNIQUE,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- COMPLAINTS TABLE
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number VARCHAR(50) NOT NULL UNIQUE,
    citizen_id UUID NOT NULL REFERENCES users(id),
    category complaint_category_enum NOT NULL,
    severity complaint_severity_enum NOT NULL DEFAULT 'MEDIUM',
    status complaint_status_enum NOT NULL DEFAULT 'SUBMITTED',
    location GEOMETRY(Point, 4326) NOT NULL,
    address_text TEXT,
    department_id BIGINT REFERENCES departments(id),
    ward_id BIGINT REFERENCES wards(id),
    assigned_officer_id UUID REFERENCES officers(id),
    is_duplicate BOOLEAN NOT NULL DEFAULT FALSE,
    master_complaint_id UUID REFERENCES complaints(id),
    sla_due_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- COMPLAINT ATTACHMENTS TABLE
CREATE TABLE complaint_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    file_url VARCHAR(1024) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    is_pii_anonymized BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    complaint_id UUID REFERENCES complaints(id),
    notification_type notification_type_enum NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    delivery_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    title VARCHAR(255),
    message_body TEXT NOT NULL,
    payload_json JSONB,
    failure_reason VARCHAR(500),
    retry_count INT NOT NULL DEFAULT 0,
    is_sent BOOLEAN NOT NULL DEFAULT FALSE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- PREDICTION HISTORIES TABLE
CREATE TABLE prediction_histories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL,
    complaint_id UUID REFERENCES complaints(id),
    input_type VARCHAR(50) NOT NULL,
    request_payload JSONB,
    response_payload JSONB,
    detected_category complaint_category_enum NOT NULL,
    predicted_severity complaint_severity_enum NOT NULL,
    confidence_score DOUBLE PRECISION NOT NULL,
    http_status INT,
    failure_reason VARCHAR(500),
    model_name VARCHAR(100),
    model_version VARCHAR(50) NOT NULL,
    node_id VARCHAR(100),
    execution_time_ms BIGINT NOT NULL,
    pii_blur_applied BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
