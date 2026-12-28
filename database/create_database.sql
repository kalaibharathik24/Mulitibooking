CREATE DATABASE IF NOT EXISTS wanderstay_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'wanderstay_user'@'localhost'
  IDENTIFIED BY 'ChangeThis_WanderStay_123!';

GRANT ALL PRIVILEGES ON wanderstay_db.* TO 'wanderstay_user'@'localhost';
FLUSH PRIVILEGES;
