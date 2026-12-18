-- RentSaja MySQL Unified Database Schema (Marketplace + Admin + Chat + Settings)
CREATE DATABASE IF NOT EXISTS rentsaja_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rentsaja_db;

CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(60) UNIQUE NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  role ENUM('USER', 'ADMIN', 'SUPER_ADMIN') DEFAULT 'USER',
  status ENUM('Active', 'Suspended', 'Deleted') DEFAULT 'Active',
  email_verified BOOLEAN DEFAULT FALSE,
  phone_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_profiles (
  user_id VARCHAR(36) PRIMARY KEY,
  avatar_url TEXT,
  location VARCHAR(100),
  bio TEXT,
  rating DECIMAL(3,2) DEFAULT 5.00,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_preferences (
  user_id VARCHAR(36) PRIMARY KEY,
  language VARCHAR(10) DEFAULT 'id',
  country VARCHAR(60) DEFAULT 'Indonesia',
  timezone VARCHAR(60) DEFAULT 'Asia/Jakarta',
  date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
  currency VARCHAR(10) DEFAULT 'IDR',
  theme ENUM('light', 'dark', 'system') DEFAULT 'light',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notification_preferences (
  user_id VARCHAR(36) PRIMARY KEY,
  new_chat BOOLEAN DEFAULT TRUE,
  rental_request BOOLEAN DEFAULT TRUE,
  booking_status BOOLEAN DEFAULT TRUE,
  payment BOOLEAN DEFAULT TRUE,
  return_reminder BOOLEAN DEFAULT TRUE,
  new_review BOOLEAN DEFAULT TRUE,
  announcements BOOLEAN DEFAULT TRUE,
  in_app BOOLEAN DEFAULT TRUE,
  email_enabled BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_blocks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  blocker_id VARCHAR(36) NOT NULL,
  blocked_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_block (blocker_id, blocked_id),
  FOREIGN KEY (blocker_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (blocked_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE categories (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  icon_name VARCHAR(50),
  custom_icon_url TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE items (
  id VARCHAR(36) PRIMARY KEY,
  owner_id VARCHAR(36) NOT NULL,
  category_id VARCHAR(36) NOT NULL,
  name VARCHAR(180) NOT NULL,
  description TEXT,
  price_per_day INT NOT NULL,
  deposit INT DEFAULT 0,
  location VARCHAR(100) NOT NULL,
  item_condition VARCHAR(50),
  image_url LONGTEXT,
  status ENUM('Active', 'Inactive', 'Pending Review', 'Rejected', 'Suspended') DEFAULT 'Active',
  moderation_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE transactions (
  id VARCHAR(36) PRIMARY KEY,
  item_id VARCHAR(36) NOT NULL,
  renter_id VARCHAR(36) NOT NULL,
  owner_id VARCHAR(36) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days INT NOT NULL,
  subtotal INT NOT NULL,
  service_fee INT NOT NULL,
  total_price INT NOT NULL,
  payment_status ENUM('Pending', 'Paid', 'Failed', 'Refunded') DEFAULT 'Pending',
  rental_status ENUM('Pending', 'Approved', 'Active', 'Completed', 'Rejected', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id),
  FOREIGN KEY (renter_id) REFERENCES users(id),
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE conversations (
  id VARCHAR(36) PRIMARY KEY,
  item_id VARCHAR(36),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE SET NULL
);

CREATE TABLE conversation_participants (
  conversation_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  PRIMARY KEY (conversation_id, user_id),
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE messages (
  id VARCHAR(36) PRIMARY KEY,
  conversation_id VARCHAR(36) NOT NULL,
  sender_id VARCHAR(36) NOT NULL,
  body TEXT,
  attachment_url LONGTEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)
);

CREATE TABLE support_tickets (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  category VARCHAR(80),
  priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
  status ENUM('Open', 'In Progress', 'Resolved', 'Closed') DEFAULT 'Open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE support_messages (
  id VARCHAR(36) PRIMARY KEY,
  ticket_id VARCHAR(36) NOT NULL,
  sender_id VARCHAR(36) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)
);

CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  admin_id VARCHAR(36) NOT NULL,
  action VARCHAR(80) NOT NULL,
  description TEXT,
  target_ref VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id)
);
