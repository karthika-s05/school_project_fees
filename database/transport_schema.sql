-- Transport module tables (run once on MySQL)
CREATE TABLE IF NOT EXISTS tbl_transport_route (
  id INT AUTO_INCREMENT PRIMARY KEY,
  routeName VARCHAR(200) NOT NULL,
  routeDescription VARCHAR(500) DEFAULT '',
  stops TEXT,
  status VARCHAR(20) DEFAULT 'Active',
  administrationId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tbl_transport_vehicle (
  id INT AUTO_INCREMENT PRIMARY KEY,
  busNo VARCHAR(50) NOT NULL,
  busRegNo VARCHAR(50) DEFAULT '',
  capacity INT DEFAULT 40,
  busTiming VARCHAR(100) DEFAULT '',
  status VARCHAR(20) DEFAULT 'Active',
  routeId INT DEFAULT NULL,
  administrationId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tbl_transport_driver (
  id INT AUTO_INCREMENT PRIMARY KEY,
  driverName VARCHAR(100) NOT NULL,
  driverPhone VARCHAR(20) NOT NULL,
  licenseNo VARCHAR(50) DEFAULT '',
  status VARCHAR(20) DEFAULT 'Active',
  vehicleId INT DEFAULT NULL,
  administrationId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tbl_student_transport (
  id INT AUTO_INCREMENT PRIMARY KEY,
  studentId VARCHAR(50) NOT NULL,
  vehicleId INT NOT NULL,
  stopName VARCHAR(150) DEFAULT '',
  annualFee DECIMAL(10,2) DEFAULT 3600.00,
  feeStatus VARCHAR(20) DEFAULT 'Unpaid',
  administrationId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_student_transport (studentId, administrationId)
);
