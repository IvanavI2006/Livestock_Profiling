-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 13, 2026 at 08:16 AM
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
-- Database: `database_livestock`
--

-- --------------------------------------------------------

--
-- Table structure for table `breeding_record`
--

CREATE TABLE `breeding_record` (
  `breeding_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `mating_date` date NOT NULL,
  `expected_farrowing_date` date DEFAULT NULL,
  `actual_farrowing_date` date DEFAULT NULL,
  `total_piglets_born` int(11) DEFAULT 0,
  `piglets_alive` int(11) DEFAULT 0,
  `piglets_weaned` int(11) DEFAULT 0
) ;

-- --------------------------------------------------------

--
-- Table structure for table `health_record`
--

CREATE TABLE `health_record` (
  `record_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `visit_date` date NOT NULL,
  `observation` varchar(255) DEFAULT NULL,
  `diagnosis` varchar(255) DEFAULT NULL,
  `medication` varchar(100) DEFAULT NULL,
  `dosage` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `pig`
--

CREATE TABLE `pig` (
  `animal_id` int(11) NOT NULL,
  `tag_number` varchar(50) NOT NULL,
  `breed` varchar(100) DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL CHECK (`gender` in ('Male','Female','Barrow','Gilt','Boar','Sow')),
  `date_of_birth` date DEFAULT NULL,
  `weight_kg` float DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Healthy'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `selling`
--

CREATE TABLE `selling` (
  `selling_id` int(11) NOT NULL,
  `sale_date` date NOT NULL,
  `buyer_name` varchar(150) NOT NULL,
  `buyer_contact_information` varchar(255) DEFAULT NULL,
  `total_invoice_amount` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `selling_details`
--

CREATE TABLE `selling_details` (
  `selling_detail_id` int(11) NOT NULL,
  `selling_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `price_per_head` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `vaccination_record`
--

CREATE TABLE `vaccination_record` (
  `vaccination_id` int(11) NOT NULL,
  `animal_id` int(11) NOT NULL,
  `vaccine_name` varchar(100) NOT NULL,
  `date_administered` date NOT NULL,
  `dosage` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `breeding_record`
--
ALTER TABLE `breeding_record`
  ADD PRIMARY KEY (`breeding_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- Indexes for table `health_record`
--
ALTER TABLE `health_record`
  ADD PRIMARY KEY (`record_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- Indexes for table `pig`
--
ALTER TABLE `pig`
  ADD PRIMARY KEY (`animal_id`),
  ADD UNIQUE KEY `tag_number` (`tag_number`);

--
-- Indexes for table `selling`
--
ALTER TABLE `selling`
  ADD PRIMARY KEY (`selling_id`);

--
-- Indexes for table `selling_details`
--
ALTER TABLE `selling_details`
  ADD PRIMARY KEY (`selling_detail_id`),
  ADD KEY `selling_id` (`selling_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- Indexes for table `vaccination_record`
--
ALTER TABLE `vaccination_record`
  ADD PRIMARY KEY (`vaccination_id`),
  ADD KEY `animal_id` (`animal_id`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `breeding_record`
--
ALTER TABLE `breeding_record`
  ADD CONSTRAINT `breeding_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

--
-- Constraints for table `health_record`
--
ALTER TABLE `health_record`
  ADD CONSTRAINT `health_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;

--
-- Constraints for table `selling_details`
--
ALTER TABLE `selling_details`
  ADD CONSTRAINT `selling_details_ibfk_1` FOREIGN KEY (`selling_id`) REFERENCES `selling` (`selling_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `selling_details_ibfk_2` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`);

--
-- Constraints for table `vaccination_record`
--
ALTER TABLE `vaccination_record`
  ADD CONSTRAINT `vaccination_record_ibfk_1` FOREIGN KEY (`animal_id`) REFERENCES `pig` (`animal_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
