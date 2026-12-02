CREATE DATABASE IF NOT EXISTS baranggay_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE baranggay_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('resident','admin','tanod') NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mobile VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  birthdate DATE NULL,
  password_hash VARCHAR(100) NOT NULL,
  status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  reject_reason VARCHAR(255) NULL,
  id_file VARCHAR(100) NULL,
  on_duty TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role_status (role, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS facilities (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  exclusive TINYINT(1) NOT NULL DEFAULT 1,
  description VARCHAR(160) NULL,
  stock INT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  facility_id VARCHAR(20) NOT NULL,
  resident_name VARCHAR(120) NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  purpose VARCHAR(500) NOT NULL,
  status ENUM('Pending','Approved','Rejected','Scheduled','Picked up','Returned') NOT NULL DEFAULT 'Pending',
  reject_reason VARCHAR(255) NULL,
  scheduled_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rsv_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_rsv_fac FOREIGN KEY (facility_id) REFERENCES facilities(id),
  INDEX idx_rsv_slot (facility_id, date, status),
  INDEX idx_rsv_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category VARCHAR(40) NOT NULL,
  house VARCHAR(60) NOT NULL,
  description VARCHAR(1000) NOT NULL,
  photo VARCHAR(100) NULL,
  status ENUM('Pending','Dispatched','Report submitted','Resolved','Rejected') NOT NULL DEFAULT 'Pending',
  reject_reason VARCHAR(255) NULL,
  tanod_id INT NULL,
  dispatch_status ENUM('New','Accepted','Reported') NULL,
  dispatched_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cmp_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_cmp_tanod FOREIGN KEY (tanod_id) REFERENCES users(id),
  INDEX idx_cmp_user (user_id),
  INDEX idx_cmp_tanod (tanod_id, dispatch_status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS incident_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  complaint_id INT NULL,
  tanod_id INT NOT NULL,
  type VARCHAR(40) NOT NULL,
  house VARCHAR(60) NOT NULL,
  incident_time DATETIME NOT NULL,
  details VARCHAR(1000) NOT NULL,
  action VARCHAR(1000) NOT NULL,
  outcome VARCHAR(40) NOT NULL,
  source ENUM('Dispatch','Self-reported') NOT NULL,
  status ENUM('Submitted','Closed') NOT NULL DEFAULT 'Submitted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_inc_cmp FOREIGN KEY (complaint_id) REFERENCES complaints(id),
  CONSTRAINT fk_inc_tanod FOREIGN KEY (tanod_id) REFERENCES users(id),
  INDEX idx_inc_tanod (tanod_id),
  INDEX idx_inc_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('success','info','warning','error') NOT NULL DEFAULT 'info',
  title VARCHAR(150) NOT NULL,
  body VARCHAR(1000) NOT NULL DEFAULT '',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_not_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_not_user (user_id, is_read)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NULL,
  title VARCHAR(120) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  type VARCHAR(30) NOT NULL,
  audience VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notice_admin FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- starter data ----------
INSERT IGNORE INTO facilities (id, name, exclusive, description, stock) VALUES
  ('court',  'Covered Court',   1, 'Capacity 200 · Sports and events', NULL),
  ('hall',   'Barangay Hall',   1, 'Capacity 80 · Meetings', NULL),
  ('tables', 'Tables & Chairs', 0, '40 sets in stock', 40),
  ('sound',  'Sound System',    1, 'Speakers and microphones', NULL);

-- Demo accounts. CHANGE THESE PASSWORDS before the system is used for real.
--   admin    admin@barangay.local     Admin@123
--   tanod    ernesto@barangay.local   Tanod@123   (Hepe / chief tanod)
--   resident juan@email.com           Resident@123
INSERT IGNORE INTO users (id, role, name, email, mobile, address, birthdate, password_hash, status) VALUES
  (1, 'admin',    'Barangay Admin',    'admin@barangay.local',    '09170000001', 'Barangay Hall, Navotas', NULL, '$2b$10$4B9MedjoYyid0En/MtLEaO3lAlhqy6Vlf/rZJeZrTVhGMXUzZg6ZK', 'Approved'),
  (2, 'tanod',    'Hepe Ernest', 'ernesto@barangay.local', '09170000002', 'Barangay Hall, Navotas', NULL, '$2b$10$VphGAByWP1RJceP.rgDnX.e.MfZ5ddsaGE1dgmhBGVQI04wgoawHW', 'Approved'),
  (5, 'resident', 'Juan Dela Cruz',    'juan@email.com',          '09171234567', '12 Mabini St., Navotas', '1990-05-14', '$2b$10$5DoHjddHzAkBgvMwLh1R4Oiwlx5M2Kw22vq1BHpwIipo3vKFq74xS', 'Approved');

INSERT IGNORE INTO notices (id, admin_id, title, message, type, audience) VALUES
  (1, 1, 'Free anti-rabies vaccination', 'Bring your pets to the barangay hall this Saturday, 8:00 AM to 12:00 NN.', 'Announcement', 'All residents'),
  (2, 1, 'Barangay assembly', 'All residents are invited to the covered court. Budget and updates will be presented.', 'Announcement', 'All residents'),
  (3, 1, 'Tanod night patrol schedule', 'Extended night patrols start next week. Report suspicious activity through the complaint form.', 'Announcement', 'All residents');
