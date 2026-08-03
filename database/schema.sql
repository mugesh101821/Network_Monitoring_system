-- =========================================
-- Network Monitoring System - Database Schema
-- =========================================

CREATE DATABASE IF NOT EXISTS network_monitor;
USE network_monitor;

-- 1. USERS TABLE
-- Stores admin/login users who access the dashboard
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,   -- never store plain password
    role ENUM('admin', 'viewer') DEFAULT 'viewer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. DEVICES TABLE
-- Stores every network device we want to monitor
CREATE TABLE devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hostname VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL UNIQUE,   -- 45 chars supports IPv6 too
    device_type ENUM('router', 'switch', 'server', 'other') DEFAULT 'other',
    location VARCHAR(100),
    status ENUM('online', 'offline', 'unknown') DEFAULT 'unknown',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. MONITORING_LOGS TABLE
-- Stores every ping result from the Python monitoring service
CREATE TABLE monitoring_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    status ENUM('online', 'offline') NOT NULL,
    latency_ms FLOAT,              -- ping response time in milliseconds
    packet_loss_percent FLOAT DEFAULT 0,
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

-- 4. ALERTS TABLE
-- Stores alerts raised when a device misbehaves
CREATE TABLE alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    alert_type ENUM('offline', 'high_latency', 'packet_loss') NOT NULL,
    message VARCHAR(255),
    severity ENUM('low', 'medium', 'high') DEFAULT 'medium',
    is_resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

-- Helpful indexes for faster queries on large data
CREATE INDEX idx_logs_device_time ON monitoring_logs(device_id, checked_at);
CREATE INDEX idx_alerts_device ON alerts(device_id);
