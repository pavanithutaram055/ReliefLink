CREATE DATABASE relieflink;
USE relieflink;
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('ADMIN','USER','VOLUNTEER','NGO','COORDINATOR') NOT NULL,
    account_status ENUM('PENDING','VERIFIED','REJECTED','BLOCKED')
        DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE volunteer_profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNIQUE NOT NULL,
    availability VARCHAR(30) DEFAULT 'UNAVAILABLE',
    skills TEXT,
    vehicle_type VARCHAR(50),
    max_capacity DECIMAL(10,2),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE coordinator_profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNIQUE NOT NULL,
    assigned_district VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE partner_organizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNIQUE NOT NULL,
    organization_name VARCHAR(150) NOT NULL,
    registration_number VARCHAR(100),
    address VARCHAR(255),
    verification_status VARCHAR(30) DEFAULT 'PENDING',
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE verification_records (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    verified_by BIGINT NOT NULL,
    verification_type VARCHAR(50),
    status VARCHAR(30),
    remarks TEXT,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);
CREATE TABLE disaster_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    disaster_name VARCHAR(150),
    disaster_type VARCHAR(50),
    start_date DATE,
    end_date DATE,
    status VARCHAR(30)
);

CREATE TABLE affected_areas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    disaster_event_id BIGINT,
    area_name VARCHAR(150),
    district VARCHAR(100),
    state VARCHAR(100),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    severity_level VARCHAR(30),
    verification_status VARCHAR(30) DEFAULT 'PENDING',
    FOREIGN KEY (disaster_event_id) REFERENCES disaster_events(id)
);
CREATE TABLE need_reports (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    report_code VARCHAR(30) UNIQUE,
    reporter_id BIGINT NOT NULL,
    affected_area_id BIGINT,
    disaster_event_id BIGINT,
    description TEXT,
    estimated_families INT,
    address VARCHAR(255),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    report_status VARCHAR(30) DEFAULT 'PENDING',
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(id),
    FOREIGN KEY (affected_area_id) REFERENCES affected_areas(id),
    FOREIGN KEY (disaster_event_id) REFERENCES disaster_events(id)
);

CREATE TABLE report_evidence (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    report_id BIGINT NOT NULL,
    image_path VARCHAR(500),
    sha256_hash VARCHAR(64),
    perceptual_hash VARCHAR(64),
    capture_date DATETIME,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    gps_latitude DECIMAL(10,7),
    gps_longitude DECIMAL(10,7),
    verification_status VARCHAR(30),
    FOREIGN KEY (report_id) REFERENCES need_reports(id),
    INDEX idx_sha256 (sha256_hash)
);

CREATE TABLE report_matches (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    report_id BIGINT NOT NULL,
    matched_report_id BIGINT NOT NULL,
    similarity_score DECIMAL(5,2),
    match_reason TEXT,
    review_status VARCHAR(30) DEFAULT 'PENDING',
    reviewed_by BIGINT,
    FOREIGN KEY (report_id) REFERENCES need_reports(id),
    FOREIGN KEY (matched_report_id) REFERENCES need_reports(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
);

CREATE TABLE report_verifications (

    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    report_id BIGINT NOT NULL,
    coordinator_id BIGINT NOT NULL,
    decision VARCHAR(30),
    remarks TEXT,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (report_id) REFERENCES need_reports(id),
    FOREIGN KEY (coordinator_id) REFERENCES users(id)
);

CREATE TABLE severity_assessments (

    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    affected_area_id BIGINT NOT NULL,
    life_threat_score INT,
    food_water_score INT,
    families_score INT,
    medical_shelter_score INT,
    accessibility_score INT,
    time_sensitivity_score INT,
    total_score INT,
    severity_level VARCHAR(30),
    coordinator_override BOOLEAN DEFAULT FALSE,
    override_reason TEXT,
    assessed_by BIGINT,
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (affected_area_id) REFERENCES affected_areas(id),
    FOREIGN KEY (assessed_by) REFERENCES users(id)
);

CREATE TABLE weather_observations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    affected_area_id BIGINT,
    source VARCHAR(50) DEFAULT 'IMD',
    district VARCHAR(100),
    warning_type VARCHAR(100),
    warning_level VARCHAR(50),
    issued_at DATETIME,
    valid_until DATETIME,
    source_url VARCHAR(500),
    review_notes TEXT,
    reviewed_by BIGINT,
    FOREIGN KEY (affected_area_id) REFERENCES affected_areas(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
);
USE relieflink;

CREATE TABLE IF NOT EXISTS weather_observations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    affected_area_id BIGINT,
    source VARCHAR(50) DEFAULT 'IMD',
    district VARCHAR(100),
    warning_type VARCHAR(100),
    warning_level VARCHAR(50),
    issued_at DATETIME,
    valid_until DATETIME,
    source_url VARCHAR(500),
    review_notes TEXT,
    reviewed_by BIGINT,
    FOREIGN KEY (affected_area_id)
        REFERENCES affected_areas(id),
    FOREIGN KEY (reviewed_by)
        REFERENCES users(id)
);
CREATE TABLE aid_needs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    affected_area_id BIGINT NOT NULL,
    resource_name VARCHAR(100),
    required_quantity DECIMAL(12,2),
    fulfilled_quantity DECIMAL(12,2) DEFAULT 0,
    unit VARCHAR(30),
    priority VARCHAR(30),
    status VARCHAR(30) DEFAULT 'OPEN',
    FOREIGN KEY (affected_area_id) REFERENCES affected_areas(id)
);

CREATE TABLE resource_offers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ngo_id BIGINT NOT NULL,
    resource_name VARCHAR(100),
    total_quantity DECIMAL(12,2),
    reserved_quantity DECIMAL(12,2) DEFAULT 0,
    unit VARCHAR(30),
    expiry_date DATE,
    availability_status VARCHAR(30),
    FOREIGN KEY (ngo_id) REFERENCES partner_organizations(id)
);

CREATE TABLE ngo_resource_requests (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    aid_need_id BIGINT NOT NULL,
    ngo_id BIGINT NOT NULL,
    requested_by BIGINT NOT NULL,
    response_status VARCHAR(30) DEFAULT 'PENDING',
    coordinator_decision VARCHAR(30) DEFAULT 'AWAITING_REVIEW',
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (aid_need_id) REFERENCES aid_needs(id),
    FOREIGN KEY (ngo_id) REFERENCES partner_organizations(id),
    FOREIGN KEY (requested_by) REFERENCES users(id)
);

CREATE TABLE ngo_resource_request_items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    request_id BIGINT NOT NULL,
    resource_offer_id BIGINT NOT NULL,
    requested_quantity DECIMAL(12,2),
    offered_quantity DECIMAL(12,2),
    FOREIGN KEY (request_id) REFERENCES ngo_resource_requests(id),
    FOREIGN KEY (resource_offer_id) REFERENCES resource_offers(id)
);

CREATE TABLE allocations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    aid_need_id BIGINT NOT NULL,
    request_item_id BIGINT NOT NULL,
    confirmed_quantity DECIMAL(12,2),
    allocation_status VARCHAR(30) DEFAULT 'CONFIRMED',
    FOREIGN KEY (aid_need_id) REFERENCES aid_needs(id),
    FOREIGN KEY (request_item_id) REFERENCES ngo_resource_request_items(id)
);
CREATE TABLE delivery_plans (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    affected_area_id BIGINT NOT NULL,
    created_by BIGINT NOT NULL,
    plan_status VARCHAR(30) DEFAULT 'PLANNED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (affected_area_id) REFERENCES affected_areas(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE dispatch_tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    delivery_plan_id BIGINT NOT NULL,
    volunteer_id BIGINT,
    pickup_location VARCHAR(255),
    destination VARCHAR(255),
    task_status VARCHAR(30) DEFAULT 'OFFERED',
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (delivery_plan_id) REFERENCES delivery_plans(id),
    FOREIGN KEY (volunteer_id) REFERENCES volunteer_profiles(id)
);

    
CREATE TABLE dispatch_assignments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    dispatch_task_id BIGINT NOT NULL,
    volunteer_id BIGINT NOT NULL,
    assignment_status VARCHAR(30),
    decline_reason TEXT,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dispatch_task_id) REFERENCES dispatch_tasks(id),
    FOREIGN KEY (volunteer_id) REFERENCES volunteer_profiles(id)
);

CREATE TABLE delivery_proofs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    dispatch_task_id BIGINT NOT NULL,
    image_path VARCHAR(500),
    quantity_delivered DECIMAL(12,2),
    acknowledgement_details TEXT,
    verification_status VARCHAR(30) DEFAULT 'PENDING',
    verified_by BIGINT,
    delivered_at DATETIME,
    FOREIGN KEY (dispatch_task_id) REFERENCES dispatch_tasks(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

USE relieflink;

CREATE TABLE IF NOT EXISTS delivery_proofs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    dispatch_task_id BIGINT NOT NULL,
    image_path VARCHAR(500),
    quantity_delivered DECIMAL(12,2),
    acknowledgement_details TEXT,
    verification_status VARCHAR(30) DEFAULT 'PENDING',
    verified_by BIGINT,
    delivered_at DATETIME,

    FOREIGN KEY (dispatch_task_id)
        REFERENCES dispatch_tasks(id),

    FOREIGN KEY (verified_by)
        REFERENCES users(id)
);
CREATE TABLE beneficiaries (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    beneficiary_code VARCHAR(30) UNIQUE,
    household_name VARCHAR(150),
    household_size INT,
    village VARCHAR(100),
    contact_number VARCHAR(20)
);

CREATE TABLE beneficiary_distributions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    beneficiary_id BIGINT NOT NULL,
    disaster_event_id BIGINT NOT NULL,
    affected_area_id BIGINT,
    dispatch_task_id BIGINT,
    resource_type VARCHAR(100),
    quantity DECIMAL(12,2),
    unit VARCHAR(30),
    verification_status VARCHAR(30) DEFAULT 'PENDING',
    approved_by BIGINT,
    delivered_at DATETIME,
    remarks TEXT,
    FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id),
    FOREIGN KEY (disaster_event_id) REFERENCES disaster_events(id),
    FOREIGN KEY (affected_area_id) REFERENCES affected_areas(id),
    FOREIGN KEY (dispatch_task_id) REFERENCES dispatch_tasks(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);