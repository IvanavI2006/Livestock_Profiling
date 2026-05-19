SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE TABLE `pig` (
  `animal_id`     int(11)      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `tag_number`    varchar(50)  NOT NULL,
  `name`          varchar(100) DEFAULT NULL,
  `breed`         varchar(100) DEFAULT NULL,
  `gender`        ENUM('Boar','Sow','Gilt','Barrow') NOT NULL,
  `date_of_birth` date         DEFAULT NULL,
  `status`        ENUM('Healthy','Sick','Quarantined','Sold','Deceased') NOT NULL DEFAULT 'Healthy',
  UNIQUE KEY `tag_number` (`tag_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `weight_log` (
  `log_id`       int(11)      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `animal_id`    int(11)      NOT NULL,
  `weighed_date` date         NOT NULL,
  `weight_kg`    float        NOT NULL,
  `notes`        varchar(255) DEFAULT NULL,
  KEY `animal_id` (`animal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `health_record` (
  `record_id`    int(11)      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `animal_id`    int(11)      NOT NULL,
  `visit_date`   date         NOT NULL,
  `veterinarian` varchar(100) DEFAULT NULL,
  `observation`  varchar(255) DEFAULT NULL,
  `diagnosis`    varchar(255) DEFAULT NULL,
  KEY `animal_id` (`animal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `health_treatment` (
  `treatment_id` int(11)      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `record_id`    int(11)      NOT NULL,
  `medication`   varchar(100) NOT NULL,
  `dosage`       varchar(50)  DEFAULT NULL,
  `notes`        varchar(255) DEFAULT NULL,
  KEY `record_id` (`record_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `vaccination_record` (
  `vaccination_id`    int(11)      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `animal_id`         int(11)      NOT NULL,
  `vaccine_name`      varchar(100) NOT NULL,
  `date_administered` date         NOT NULL,
  `dosage`            varchar(50)  DEFAULT NULL,
  `next_due_date`     date         DEFAULT NULL,
  `batch_number`      varchar(100) DEFAULT NULL,
  `administered_by`   varchar(100) DEFAULT NULL,
  KEY `animal_id` (`animal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `breeding_record` (
  `breeding_id`             int(11)      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `animal_id`               int(11)      NOT NULL,
  `sire_id`                 int(11)      DEFAULT NULL,
  `mating_date`             date         NOT NULL,
  `expected_farrowing_date` date         DEFAULT NULL,
  `actual_farrowing_date`   date         DEFAULT NULL,
  `total_piglets_born`      int(11)      DEFAULT 0,
  `piglets_alive`           int(11)      DEFAULT 0,
  `piglets_weaned`          int(11)      DEFAULT 0,
  `notes`                   varchar(255) DEFAULT NULL,
  KEY `animal_id` (`animal_id`),
  KEY `sire_id` (`sire_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

ALTER TABLE `weight_log`
  ADD CONSTRAINT `weight_log_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

ALTER TABLE `health_record`
  ADD CONSTRAINT `health_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

ALTER TABLE `health_treatment`
  ADD CONSTRAINT `health_treatment_ibfk_1` FOREIGN KEY (`record_id`) REFERENCES `health_record` (`record_id`) ON DELETE CASCADE;

ALTER TABLE `vaccination_record`
  ADD CONSTRAINT `vaccination_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

ALTER TABLE `breeding_record`
  ADD CONSTRAINT `breeding_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `breeding_record_ibfk_2` FOREIGN KEY (`sire_id`) REFERENCES `pig` (`animal_id`) ON DELETE SET NULL;

COMMIT;
