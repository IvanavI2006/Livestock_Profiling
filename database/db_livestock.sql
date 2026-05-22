-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 22, 2026 at 02:41 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_livestock`
--

-- --------------------------------------------------------

--
-- Table structure for table `breeding_record`
--

CREATE TABLE `breeding_record` (
  `breeding_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `sire_id` int(11) DEFAULT NULL,
  `mating_date` date NOT NULL,
  `expected_farrowing_date` date DEFAULT NULL,
  `actual_farrowing_date` date DEFAULT NULL,
  `total_piglets_born` int(11) DEFAULT 0,
  `piglets_alive` int(11) DEFAULT 0,
  `piglets_weaned` int(11) DEFAULT 0,
  `notes` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `health_record`
--

CREATE TABLE `health_record` (
  `record_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `visit_date` date NOT NULL,
  `veterinarian` varchar(100) DEFAULT NULL,
  `observation` varchar(255) DEFAULT NULL,
  `diagnosis` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `health_treatment`
--

CREATE TABLE `health_treatment` (
  `treatment_id` int(11) NOT NULL,
  `record_id` int(11) NOT NULL,
  `medication` varchar(100) NOT NULL,
  `dosage` varchar(50) DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pig`
--

CREATE TABLE `pig` (
  `animal_id` int(11) NOT NULL,
  `tag_number` varchar(50) NOT NULL,
  `breed` varchar(100) DEFAULT NULL,
  `gender` enum('Boar','Sow','Gilt','Barrow') NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `status` enum('Healthy','Sick','Quarantined','Sold','Deceased') NOT NULL DEFAULT 'Healthy'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pig`
--

INSERT INTO `pig` (`animal_id`, `tag_number`, `breed`, `gender`, `date_of_birth`, `status`) VALUES
(1, '112', 'SDwad', 'Sow', '2026-05-20', 'Healthy');

-- --------------------------------------------------------

--
-- Table structure for table `vaccination_record`
--

CREATE TABLE `vaccination_record` (
  `vaccination_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `vaccine_name` varchar(100) NOT NULL,
  `date_administered` date NOT NULL,
  `dosage` varchar(50) DEFAULT NULL,
  `next_due_date` date DEFAULT NULL,
  `batch_number` varchar(100) DEFAULT NULL,
  `administered_by` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `weight_log`
--

CREATE TABLE `weight_log` (
  `log_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `weighed_date` date NOT NULL,
  `weight_kg` float NOT NULL,
  `notes` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `breeding_record`
--
ALTER TABLE `breeding_record`
  ADD PRIMARY KEY (`breeding_id`),
  ADD KEY `animal_id` (`animal_id`),
  ADD KEY `sire_id` (`sire_id`);

--
-- Indexes for table `health_record`
--
ALTER TABLE `health_record`
  ADD PRIMARY KEY (`record_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- Indexes for table `health_treatment`
--
ALTER TABLE `health_treatment`
  ADD PRIMARY KEY (`treatment_id`),
  ADD KEY `record_id` (`record_id`);

--
-- Indexes for table `pig`
--
ALTER TABLE `pig`
  ADD PRIMARY KEY (`animal_id`),
  ADD UNIQUE KEY `tag_number` (`tag_number`);

--
-- Indexes for table `vaccination_record`
--
ALTER TABLE `vaccination_record`
  ADD PRIMARY KEY (`vaccination_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- Indexes for table `weight_log`
--
ALTER TABLE `weight_log`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `breeding_record`
--
ALTER TABLE `breeding_record`
  MODIFY `breeding_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `health_record`
--
ALTER TABLE `health_record`
  MODIFY `record_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `health_treatment`
--
ALTER TABLE `health_treatment`
  MODIFY `treatment_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pig`
--
ALTER TABLE `pig`
  MODIFY `animal_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `vaccination_record`
--
ALTER TABLE `vaccination_record`
  MODIFY `vaccination_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `weight_log`
--
ALTER TABLE `weight_log`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `breeding_record`
--
ALTER TABLE `breeding_record`
  ADD CONSTRAINT `breeding_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `breeding_record_ibfk_2` FOREIGN KEY (`sire_id`) REFERENCES `pig` (`animal_id`) ON DELETE SET NULL;

--
-- Constraints for table `health_record`
--
ALTER TABLE `health_record`
  ADD CONSTRAINT `health_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

--
-- Constraints for table `health_treatment`
--
ALTER TABLE `health_treatment`
  ADD CONSTRAINT `health_treatment_ibfk_1` FOREIGN KEY (`record_id`) REFERENCES `health_record` (`record_id`) ON DELETE CASCADE;

--
-- Constraints for table `vaccination_record`
--
ALTER TABLE `vaccination_record`
  ADD CONSTRAINT `vaccination_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

--
-- Constraints for table `weight_log`
--
ALTER TABLE `weight_log`
  ADD CONSTRAINT `weight_log_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
