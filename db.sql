
-- Database: eb_management

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    meter_no VARCHAR(50) UNIQUE NOT NULL,
    role ENUM('ADMIN', 'USER') DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bills (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    month VARCHAR(20) NOT NULL,
    prev_reading INT NOT NULL,
    curr_reading INT NOT NULL,
    units INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status ENUM('PAID', 'UNPAID', 'OVERDUE') DEFAULT 'UNPAID',
    due_date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    bill_id INT,
    user_id INT,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_mode VARCHAR(50) DEFAULT 'Online',
    FOREIGN KEY (bill_id) REFERENCES bills(bill_id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('PENDING', 'IN_PROGRESS', 'RESOLVED') DEFAULT 'PENDING',
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE works (
    work_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM',
    status ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED') DEFAULT 'NOT_STARTED',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- Sample Data
INSERT INTO users (name, email, password, address, meter_no, role) VALUES 
('System Admin', 'admin@voltflow.com', 'admin123', 'Head Office, City Center', 'ADMIN-001', 'ADMIN'),
('John Doe', 'john@example.com', 'user123', '123 Electric Ave, Power City', 'MTR-88291', 'USER'),
('Jane Smith', 'jane@example.com', 'user123', '456 Lightning Blvd, Volt Town', 'MTR-99381', 'USER');

INSERT INTO admin (username, password) VALUES ('admin', 'admin123');

INSERT INTO bills (user_id, month, prev_reading, curr_reading, units, amount, status, due_date) VALUES 
(2, 'October 2024', 4500, 4750, 250, 1500.00, 'PAID', '2024-11-10'),
(2, 'November 2024', 4750, 5100, 350, 2250.00, 'UNPAID', '2024-12-10');

INSERT INTO payments (bill_id, user_id, amount, payment_mode) VALUES (1, 2, 1500.00, 'Credit Card');

INSERT INTO works (title, description, priority, status) VALUES 
('Transformer Maintenance', 'Annual checkup for Sector 7 transformer.', 'HIGH', 'IN_PROGRESS'),
('Substation Upgrade', 'Installing new circuit breakers at the main hub.', 'MEDIUM', 'NOT_STARTED');
