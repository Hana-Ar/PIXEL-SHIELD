-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `pixelshield`
--

-- --------------------------------------------------------

--
-- Structure de la table `alerts`
--

CREATE TABLE `alerts` (
  `id` bigint(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `description` varchar(2000) NOT NULL,
  `resolved` bit(1) NOT NULL,
  `severity` enum('CRITICAL','HIGH','LOW','MEDIUM') NOT NULL,
  `source_ip` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `log_entry_id` bigint(20) DEFAULT NULL,
  `resolution_comment` varchar(500) DEFAULT NULL,
  `resolved_at` datetime DEFAULT NULL,
  `resolved_by` varchar(255) DEFAULT NULL,
  `first_seen_at` datetime(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- RELATIONS POUR LA TABLE `alerts`:
--   `log_entry_id`
--       `logs` -> `id`
--

--
-- Déchargement des données de la table `alerts`
--

INSERT INTO `alerts` (`id`, `created_at`, `description`, `resolved`, `severity`, `source_ip`, `title`, `log_entry_id`, `resolution_comment`, `resolved_at`, `resolved_by`, `first_seen_at`) VALUES
(1, '2026-08-22 20:03:47.876121', 'Un ??v??nement critique a ??t?? enregistr?? : Intrusion d??tect??e sur le port 22', b'1', 'CRITICAL', '192.0.2.50', 'Log critique détecté', 2, 'Faux positif — trafic légitime confirmé avec l\'équipe réseau', '2026-09-17 10:29:19', 'demo_admin', NULL),
(2, '2026-08-22 20:05:55.056395', '5 tentatives ??chou??es depuis l\'IP 192.0.2.5 en moins de 10 minutes', b'1', 'HIGH', '192.0.2.5', 'Possible attaque par force brute', 7, NULL, NULL, NULL, NULL),
(3, '2026-09-03 19:35:49.087829', 'Un événement critique a été enregistré : Multiple failed SSH login attempts detected', b'0', 'CRITICAL', '192.0.2.50', 'Log critique détecté', 8, NULL, NULL, NULL, NULL),
(4, '2026-09-08 13:10:11.294046', '5 tentatives échouées depuis l\'IP 203.0.113.42 en moins de 10 minutes', b'0', 'HIGH', '203.0.113.42', 'Possible attaque par force brute', 19, NULL, NULL, NULL, NULL),
(5, '2026-09-08 13:10:11.628543', '6 tentatives échouées depuis l\'IP 203.0.113.42 en moins de 10 minutes', b'1', 'HIGH', '203.0.113.42', 'Possible attaque par force brute', 20, NULL, NULL, NULL, NULL),
(6, '2026-09-08 13:10:11.958919', 'Un événement critique a été enregistré : Exploitation détectée : tentative d\'accès non autorisé au port 22 (SSH)', b'0', 'CRITICAL', '198.51.100.17', 'Log critique détecté', 21, NULL, NULL, NULL, NULL),
(7, '2026-09-08 13:10:12.284245', 'Un événement critique a été enregistré : Signature d\'attaque connue détectée (CVE-2024-XXXX simulation)', b'0', 'CRITICAL', '198.51.100.17', 'Log critique détecté', 22, NULL, NULL, NULL, NULL),
(8, '2026-09-16 11:48:46.823177', '5 tentatives échouées depuis l\'IP 2001:db8::1 en moins de 10 minutes', b'0', 'HIGH', '2001:db8::1', 'Possible attaque par force brute', 29, NULL, NULL, NULL, NULL),
(9, '2026-12-02 13:44:19.923172', '5 tentatives échouées depuis l\'IP 2001:db8::1 en moins de 10 minutes', b'0', 'HIGH', '2001:db8::1', 'Possible attaque par force brute', 42, NULL, NULL, NULL, NULL),
(10, '2026-12-12 22:59:14.532389', '5 tentatives échouées depuis l\'IP 2001:db8::1 en moins de 10 minutes', b'0', 'HIGH', '2001:db8::1', 'Possible attaque par force brute', 52, NULL, NULL, NULL, '2026-12-12 22:54:10.180047'),
(11, '2026-12-12 23:14:45.564020', '9 tentatives échouées depuis l\'IP 2001:db8::1 en moins de 10 minutes', b'0', 'HIGH', '2001:db8::1', 'Possible attaque par force brute', 64, NULL, NULL, NULL, '2026-12-12 23:05:22.725256'),
(12, '2026-12-12 23:33:08.878106', '5 tentatives échouées depuis l\'IP 2001:db8::1 en moins de 10 minutes', b'1', 'HIGH', '2001:db8::1', 'Possible attaque par force brute', 74, 'Test / simulation activity.', '2026-12-14 07:03:08', 'demo_admin', '2026-12-12 23:29:33.545454'),
(13, '2026-12-14 11:47:45.184135', '5 tentatives échouées depuis l\'IP 203.0.113.12 en moins de 10 minutes', b'0', 'HIGH', '203.0.113.12', 'Possible attaque par force brute', 139, NULL, NULL, NULL, '2026-12-14 11:47:44.551706'),
(14, '2026-12-14 12:22:05.991314', 'Motif suspect reçu depuis l\'IP 203.0.113.140 : [SIMULATION] HTTP GET /products?id=1\' OR 1=1 --', b'0', 'HIGH', '203.0.113.140', 'Possible injection SQL', 142, NULL, NULL, NULL, '2026-12-14 12:22:05.970359');

-- --------------------------------------------------------

--
-- Structure de la table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint(20) NOT NULL,
  `action` varchar(255) NOT NULL,
  `details` varchar(1000) DEFAULT NULL,
  `timestamp` datetime(6) NOT NULL,
  `username` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- RELATIONS POUR LA TABLE `audit_logs`:
--

--
-- Déchargement des données de la table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `action`, `details`, `timestamp`, `username`) VALUES
(1, 'LOGIN', 'Connexion réussie', '2026-09-08 13:50:26.370419', 'demo_analyst'),
(2, 'RESOLVE_ALERT', 'Alerte #5 (Possible attaque par force brute) marquée comme résolue', '2026-09-08 13:51:09.900944', 'demo_analyst'),
(3, 'LOGIN', 'Connexion réussie', '2026-09-08 13:51:32.053874', 'demo_admin'),
(4, 'UPDATE_ROLE', 'Rôle de abc changé de USER à ANALYST', '2026-09-08 13:52:04.627488', 'demo_admin'),
(5, 'LOGIN', 'Connexion réussie', '2026-09-08 13:58:35.690924', 'demo_admin'),
(6, 'LOGIN', 'Connexion réussie', '2026-09-08 17:56:52.802099', 'demo_admin'),
(7, 'LOGIN', 'Connexion réussie', '2026-09-09 20:27:39.786922', 'demo_admin'),
(8, 'LOGIN', 'Connexion réussie', '2026-09-09 20:27:47.128589', 'demo_admin'),
(9, 'LOGIN', 'Connexion réussie', '2026-09-09 20:27:59.026286', 'demo_admin'),
(10, 'LOGIN', 'Connexion réussie', '2026-09-09 20:28:23.239813', 'demo_admin'),
(11, 'LOGIN', 'Connexion réussie', '2026-09-09 20:28:46.789652', 'demo_admin'),
(12, 'LOGIN', 'Connexion réussie', '2026-09-09 20:29:05.542553', 'demo_admin'),
(13, 'LOGIN', 'Connexion réussie', '2026-09-16 08:28:06.102911', 'demo_admin'),
(14, 'LOGIN', 'Connexion réussie', '2026-09-16 08:28:45.234440', 'demo_admin'),
(15, 'LOGIN', 'Connexion réussie', '2026-09-16 08:29:10.995586', 'demo_admin'),
(16, 'LOGIN', 'Connexion réussie', '2026-09-16 08:29:20.457544', 'demo_admin'),
(17, 'LOGIN', 'Connexion réussie', '2026-09-16 08:32:02.001302', 'demo_admin'),
(18, 'LOGIN', 'Connexion réussie', '2026-09-16 08:34:29.922857', 'demo_analyst'),
(19, 'LOGIN', 'Connexion réussie', '2026-09-16 08:36:16.460068', 'demo_admin'),
(20, 'LOGIN', 'Connexion réussie', '2026-09-16 08:37:07.199518', 'demo_analyst'),
(21, 'LOGIN', 'Connexion réussie', '2026-09-16 08:38:11.873857', 'demo_user'),
(22, 'LOGIN', 'Connexion réussie', '2026-09-16 08:38:22.496963', 'demo_user'),
(23, 'LOGIN', 'Connexion réussie', '2026-09-16 08:41:18.553554', 'demo_user'),
(24, 'LOGIN', 'Connexion réussie', '2026-09-16 11:38:34.209184', 'demo_admin'),
(25, 'LOGIN', 'Connexion réussie', '2026-09-16 11:44:51.240301', 'demo_admin'),
(26, 'LOGIN', 'Connexion réussie', '2026-09-16 12:23:35.176216', 'demo_analyst'),
(27, 'LOGIN', 'Connexion réussie', '2026-09-16 12:24:00.096373', 'demo_admin'),
(28, 'LOGIN', 'Connexion réussie', '2026-09-16 12:32:13.207334', 'demo_admin'),
(29, 'LOGIN', 'Connexion réussie', '2026-09-16 18:21:43.176533', 'demo_admin'),
(30, 'LOGIN', 'Connexion réussie', '2026-09-16 18:31:00.024023', 'demo_admin'),
(31, 'LOGIN', 'Connexion réussie', '2026-09-17 10:16:31.990805', 'demo_admin'),
(32, 'RESOLVE_ALERT', 'Alerte #1 (Log critique d??tect??) marquée comme résolue — commentaire: Faux positif — trafic légitime confirmé avec l\'équipe réseau', '2026-09-17 10:27:25.625609', 'demo_admin'),
(33, 'RESOLVE_ALERT', 'Alerte #1 (Log critique d??tect??) marquée comme résolue — commentaire: Faux positif — trafic légitime confirmé avec l\'équipe réseau', '2026-09-17 10:29:19.409952', 'demo_admin'),
(34, 'LOGIN', 'Connexion réussie', '2026-12-02 13:47:10.864276', 'demo_temp'),
(35, 'LOGIN', 'Connexion réussie', '2026-12-02 13:49:04.876262', 'demo_admin'),
(36, 'LOGIN', 'Connexion réussie', '2026-12-12 23:46:01.979534', 'demo_tester'),
(37, 'LOGIN', 'Connexion réussie', '2026-12-12 23:46:15.632349', 'demo_admin'),
(38, 'LOGIN', 'Connexion réussie', '2026-12-12 23:46:36.303861', 'demo_temp'),
(39, 'LOGIN', 'Connexion réussie', '2026-12-12 23:52:00.338854', 'demo_admin'),
(40, 'LOGIN', 'Connexion réussie', '2026-12-13 15:09:23.078255', 'demo_admin'),
(41, 'LOGIN', 'Connexion réussie', '2026-12-13 17:22:57.591707', 'demo_admin'),
(42, 'LOGIN', 'Connexion réussie', '2026-12-13 17:25:14.752548', 'demo_admin'),
(43, 'LOGIN', 'Connexion réussie', '2026-12-13 17:26:56.867128', 'demo_admin'),
(44, 'LOGIN', 'Connexion réussie', '2026-12-13 19:41:19.391598', 'demo_admin'),
(45, 'LOGIN', 'Connexion réussie', '2026-12-13 19:52:35.193559', 'demo_admin'),
(46, 'LOGIN', 'Connexion réussie', '2026-12-13 20:10:27.665171', 'demo_admin'),
(47, 'LOGIN', 'Connexion réussie', '2026-12-13 20:36:08.136468', 'demo_admin'),
(48, 'LOGIN', 'Connexion réussie', '2026-12-13 20:40:42.361504', 'demo_admin'),
(49, 'LOGIN', 'Connexion réussie', '2026-12-14 06:51:36.058001', 'demo_admin'),
(50, 'UPDATE_STATUS', 'Compte demo_temp désactivé', '2026-12-14 06:54:54.969780', 'demo_admin'),
(51, 'RESOLVE_ALERT', 'Alerte #12 (Possible attaque par force brute) marquée comme résolue — commentaire: Test / simulation activity.', '2026-12-14 07:03:08.335716', 'demo_admin'),
(52, 'LOGIN', 'Connexion réussie', '2026-12-14 10:10:19.147517', 'demo_admin'),
(53, 'LOGIN', 'Connexion réussie', '2026-12-14 11:14:12.726760', 'demo_admin'),
(54, 'LOGIN', 'Connexion réussie', '2026-12-14 11:21:22.635282', 'demo_admin'),
(55, 'LOGIN', 'Connexion réussie', '2026-12-14 11:46:34.917140', 'demo_admin'),
(56, 'PASSWORD_CHANGE_FAILED', 'Mot de passe actuel incorrect', '2026-12-14 11:46:35.518552', 'demo_admin'),
(57, 'LOGIN', 'Connexion réussie', '2026-12-14 11:47:44.291453', 'demo_tester'),
(58, 'AUTO_BLOCK_IP', 'IP 203.0.113.12 bloquée pour 60 min — Possible attaque par force brute (alerte #13)', '2026-12-14 11:47:45.207702', 'SYSTEM'),
(59, 'LOGIN', 'Connexion réussie', '2026-12-14 11:49:34.877693', 'demo_admin'),
(60, 'LOGIN', 'Connexion réussie', '2026-12-14 12:21:50.960369', 'demo_admin');

-- --------------------------------------------------------

--
-- Structure de la table `blocked_ips`
--

CREATE TABLE `blocked_ips` (
  `id` bigint(20) NOT NULL,
  `ip_address` varchar(64) NOT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `blocked_by` varchar(255) NOT NULL,
  `automatic` bit(1) NOT NULL,
  `active` bit(1) NOT NULL,
  `blocked_at` datetime(6) NOT NULL,
  `expires_at` datetime(6) DEFAULT NULL,
  `unblocked_at` datetime(6) DEFAULT NULL,
  `unblocked_by` varchar(255) DEFAULT NULL,
  `related_alert_id` bigint(20) DEFAULT NULL,
  `hits` bigint(20) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- RELATIONS POUR LA TABLE `blocked_ips`:
--

--
-- Déchargement des données de la table `blocked_ips`
--

INSERT INTO `blocked_ips` (`id`, `ip_address`, `reason`, `blocked_by`, `automatic`, `active`, `blocked_at`, `expires_at`, `unblocked_at`, `unblocked_by`, `related_alert_id`, `hits`) VALUES
(1, '203.0.113.12', 'Possible attaque par force brute (alerte #13)', 'SYSTEM', b'1', b'1', '2026-12-14 11:47:45.200408', '2026-12-14 12:47:45.200408', NULL, NULL, 13, 2);

-- --------------------------------------------------------

--
-- Structure de la table `logs`
--

CREATE TABLE `logs` (
  `id` bigint(20) NOT NULL,
  `ip_address` varchar(255) NOT NULL,
  `level` enum('CRITICAL','INFO','WARNING') NOT NULL,
  `message` varchar(2000) NOT NULL,
  `source` varchar(255) NOT NULL,
  `timestamp` datetime(6) NOT NULL,
  `username` varchar(255) DEFAULT NULL,
  `port` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- RELATIONS POUR LA TABLE `logs`:
--

--
-- Déchargement des données de la table `logs`
--

INSERT INTO `logs` (`id`, `ip_address`, `level`, `message`, `source`, `timestamp`, `username`, `port`) VALUES
(1, '192.0.2.10', 'WARNING', 'Tentative de connexion ??chou??e 3 fois', 'auth-service', '2026-08-22 19:42:12.022786', NULL, NULL),
(2, '192.0.2.50', 'CRITICAL', 'Intrusion d??tect??e sur le port 22', 'firewall', '2026-08-22 20:03:47.718275', NULL, NULL),
(3, '192.0.2.5', 'WARNING', 'Connexion ??chou??e pour l\'utilisateur test', 'auth-service', '2026-08-22 20:05:47.888527', NULL, NULL),
(4, '192.0.2.5', 'WARNING', 'Connexion ??chou??e pour l\'utilisateur test', 'auth-service', '2026-08-22 20:05:49.766220', NULL, NULL),
(5, '192.0.2.5', 'WARNING', 'Connexion ??chou??e pour l\'utilisateur test', 'auth-service', '2026-08-22 20:05:51.608267', NULL, NULL),
(6, '192.0.2.5', 'WARNING', 'Connexion ??chou??e pour l\'utilisateur test', 'auth-service', '2026-08-22 20:05:53.356282', NULL, NULL),
(7, '192.0.2.5', 'WARNING', 'Connexion ??chou??e pour l\'utilisateur test', 'auth-service', '2026-08-22 20:05:55.043194', NULL, NULL),
(8, '192.0.2.50', 'CRITICAL', 'Multiple failed SSH login attempts detected', 'Linux SSH', '2026-09-03 19:35:48.940599', NULL, NULL),
(9, '192.0.2.25', 'WARNING', 'Repeated authentication failures detected', 'Authentication Service', '2026-09-03 19:36:38.569760', NULL, NULL),
(10, '192.0.2.20', 'INFO', 'Session utilisateur renouvelée', 'api-gateway', '2026-09-08 13:10:08.352747', NULL, NULL),
(11, '192.0.2.12', 'INFO', 'Requête GET /api/status traitée', 'web-server', '2026-09-08 13:10:08.690745', NULL, NULL),
(12, '192.0.2.40', 'INFO', 'Session utilisateur renouvelée', 'web-server', '2026-09-08 13:10:09.014489', NULL, NULL),
(13, '192.0.2.16', 'INFO', 'Connexion réussie pour l\'utilisateur admin', 'auth-service', '2026-09-08 13:10:09.334498', NULL, NULL),
(14, '192.0.2.7', 'INFO', 'Connexion réussie pour l\'utilisateur admin', 'api-gateway', '2026-09-08 13:10:09.641348', NULL, NULL),
(15, '203.0.113.42', 'WARNING', 'Connexion échouée pour l\'utilisateur admin (tentative 1)', 'auth-service', '2026-09-08 13:10:09.968888', NULL, NULL),
(16, '203.0.113.42', 'WARNING', 'Connexion échouée pour l\'utilisateur admin (tentative 2)', 'auth-service', '2026-09-08 13:10:10.287881', NULL, NULL),
(17, '203.0.113.42', 'WARNING', 'Connexion échouée pour l\'utilisateur admin (tentative 3)', 'auth-service', '2026-09-08 13:10:10.602775', NULL, NULL),
(18, '203.0.113.42', 'WARNING', 'Connexion échouée pour l\'utilisateur admin (tentative 4)', 'auth-service', '2026-09-08 13:10:10.940135', NULL, NULL),
(19, '203.0.113.42', 'WARNING', 'Connexion échouée pour l\'utilisateur admin (tentative 5)', 'auth-service', '2026-09-08 13:10:11.274846', NULL, NULL),
(20, '203.0.113.42', 'WARNING', 'Connexion échouée pour l\'utilisateur admin (tentative 6)', 'auth-service', '2026-09-08 13:10:11.610367', NULL, NULL),
(21, '198.51.100.17', 'CRITICAL', 'Exploitation détectée : tentative d\'accès non autorisé au port 22 (SSH)', 'firewall', '2026-09-08 13:10:11.948057', NULL, NULL),
(22, '198.51.100.17', 'CRITICAL', 'Signature d\'attaque connue détectée (CVE-2024-XXXX simulation)', 'ids-sensor', '2026-09-08 13:10:12.268395', NULL, NULL),
(23, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-16 11:38:34.381977', 'demo_admin', NULL),
(24, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-16 11:44:51.251710', 'demo_admin', NULL),
(25, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 11:47:35.219781', 'demo_admin', NULL),
(26, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 11:48:34.108163', 'demo_admin', NULL),
(27, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 11:48:38.579345', 'demo_admin', NULL),
(28, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 11:48:41.431706', 'demo_admin', NULL),
(29, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 11:48:46.758514', 'demo_admin', NULL),
(30, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 11:48:51.862303', 'demo_admin', NULL),
(31, '2001:db8::1', 'INFO', 'Login successful for user demo_analyst', 'AUTH', '2026-09-16 12:23:35.294810', 'demo_analyst', NULL),
(32, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-09-16 12:23:54.489192', 'demo_admin', NULL),
(33, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-16 12:24:00.113965', 'demo_admin', NULL),
(34, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-16 12:32:13.352803', 'demo_admin', NULL),
(35, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-16 18:21:43.337006', 'demo_admin', NULL),
(36, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-16 18:31:00.032557', 'demo_admin', NULL),
(37, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-09-17 10:16:32.136630', 'demo_admin', NULL),
(38, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-12-02 13:39:17.491256', 'demo_admin', NULL),
(39, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-02 13:41:55.855046', 'admin@pixelshield-demo.test', NULL),
(40, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-02 13:44:08.373195', 'admin@pixelshield-demo.test', NULL),
(41, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-02 13:44:13.789110', 'admin@pixelshield-demo.test', NULL),
(42, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-02 13:44:19.858522', 'admin@pixelshield-demo.test', NULL),
(43, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-02 13:46:08.124647', 'demo_temp@pixelshield-demo.test', NULL),
(44, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-02 13:46:55.828050', 'demo_temp@pixelshield-demo.test', NULL),
(45, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-02 13:47:06.269457', 'demo_temp@pixelshield-demo.test', NULL),
(46, '2001:db8::1', 'INFO', 'Login successful for user demo_temp', 'AUTH', '2026-12-02 13:47:10.888533', 'demo_temp', NULL),
(47, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-02 13:49:04.885690', 'demo_admin', NULL),
(48, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 22:54:10.180047', 'admin@pixelshield-demo.test', NULL),
(49, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 22:55:00.420928', 'admin@pixelshield-demo.test', NULL),
(50, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 22:57:32.400003', 'admin@pixelshield-demo.test', NULL),
(51, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 22:59:04.948275', 'admin@pixelshield-demo.test', NULL),
(52, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 22:59:14.499354', 'admin@pixelshield-demo.test', NULL),
(53, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:01:37.663126', 'admin@pixelshield-demo.test', NULL),
(54, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:01:40.829504', 'admin@pixelshield-demo.test', NULL),
(55, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:01:41.812653', 'admin@pixelshield-demo.test', NULL),
(56, '2001:db8::1', 'WARNING', 'Login failed for user admin@email.com', 'AUTH', '2026-12-12 23:05:22.725256', 'admin@email.com', NULL),
(57, '2001:db8::1', 'WARNING', 'Login failed for user admin@email.com', 'AUTH', '2026-12-12 23:05:29.208944', 'admin@email.com', NULL),
(58, '2001:db8::1', 'WARNING', 'Login failed for user admin@email.com', 'AUTH', '2026-12-12 23:05:51.527065', 'admin@email.com', NULL),
(59, '2001:db8::1', 'WARNING', 'Login failed for user admin@email.com', 'AUTH', '2026-12-12 23:09:16.754567', 'admin@email.com', NULL),
(60, '2001:db8::1', 'WARNING', 'Login failed for user admin@email.com', 'AUTH', '2026-12-12 23:09:18.986302', 'admin@email.com', NULL),
(61, '2001:db8::1', 'WARNING', 'Login failed for user admin@email.com', 'AUTH', '2026-12-12 23:09:25.220743', 'admin@email.com', NULL),
(62, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:12:37.867309', 'admin@pixelshield-demo.test', NULL),
(63, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:12:39.683090', 'admin@pixelshield-demo.test', NULL),
(64, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:14:45.547246', 'admin@pixelshield-demo.test', NULL),
(65, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:14:48.814924', 'admin@pixelshield-demo.test', NULL),
(66, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:15:35.716585', 'admin@pixelshield-demo.test', NULL),
(67, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:15:51.416369', 'admin@pixelshield-demo.test', NULL),
(68, '2001:db8::1', 'WARNING', 'Login failed for user analyst@pixelshield-demo.test', 'AUTH', '2026-12-12 23:16:39.078384', 'analyst@pixelshield-demo.test', NULL),
(69, '2001:db8::1', 'WARNING', 'Login failed for user analyst@pixelshield-demo.test', 'AUTH', '2026-12-12 23:16:40.274463', 'analyst@pixelshield-demo.test', NULL),
(70, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:29:33.545454', 'admin@pixelshield-demo.test', NULL),
(71, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-12 23:29:41.053839', 'demo_temp@pixelshield-demo.test', NULL),
(72, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-12 23:31:36.193033', 'demo_temp@pixelshield-demo.test', NULL),
(73, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-12 23:32:09.636781', 'demo_temp@pixelshield-demo.test', NULL),
(74, '2001:db8::1', 'WARNING', 'Login failed for user tester@pixelshield-demo.test', 'AUTH', '2026-12-12 23:33:08.826089', 'tester@pixelshield-demo.test', NULL),
(75, '2001:db8::1', 'WARNING', 'Login failed for user admin@pixelshield-demo.test', 'AUTH', '2026-12-12 23:38:23.552090', 'admin@pixelshield-demo.test', NULL),
(76, '2001:db8::1', 'INFO', 'Login successful for user demo_tester', 'AUTH', '2026-12-12 23:46:01.998783', 'demo_tester', NULL),
(77, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-12 23:46:15.648918', 'demo_admin', NULL),
(78, '2001:db8::1', 'INFO', 'Login successful for user demo_temp', 'AUTH', '2026-12-12 23:46:36.318926', 'demo_temp', NULL),
(79, '2001:db8::1', 'WARNING', 'Login failed for user demo_temp@pixelshield-demo.test', 'AUTH', '2026-12-12 23:49:14.430319', 'demo_temp@pixelshield-demo.test', NULL),
(80, '2001:db8::1', 'WARNING', 'Login failed for user tester@pixelshield-demo.test', 'AUTH', '2026-12-12 23:49:35.814061', 'tester@pixelshield-demo.test', NULL),
(81, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-12 23:52:00.357642', 'demo_admin', NULL),
(82, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 15:09:23.204601', 'demo_admin', NULL),
(83, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 17:22:57.674859', 'demo_admin', NULL),
(84, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-12-13 17:24:23.283105', 'demo_admin', NULL),
(85, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 17:25:14.764939', 'demo_admin', NULL),
(86, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 17:26:56.912441', 'demo_admin', NULL),
(87, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 19:41:19.439561', 'demo_admin', NULL),
(88, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 19:52:35.222325', 'demo_admin', NULL),
(89, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 20:10:27.692859', 'demo_admin', NULL),
(90, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:04.233745', NULL, NULL),
(91, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:08.612537', NULL, NULL),
(92, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:13.539670', NULL, NULL),
(93, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:17.248623', NULL, NULL),
(94, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:20.618036', NULL, NULL),
(95, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:22.890752', NULL, NULL),
(96, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:27.453658', NULL, NULL),
(97, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:30.098707', NULL, NULL),
(98, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:33.319268', NULL, NULL),
(99, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:13:36.358697', NULL, NULL),
(100, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:30.035926', NULL, NULL),
(101, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:34.117122', NULL, NULL),
(102, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:35.475811', NULL, NULL),
(103, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:36.927890', NULL, NULL),
(104, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:37.793219', NULL, NULL),
(105, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:38.641583', NULL, NULL),
(106, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:39.480112', NULL, NULL),
(107, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:40.150632', NULL, NULL),
(108, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:40.908287', NULL, NULL),
(109, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:15:49.336827', NULL, NULL),
(110, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:28.282994', NULL, NULL),
(111, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:37.520857', NULL, NULL),
(112, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:42.372787', NULL, NULL),
(113, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:46.516792', NULL, NULL),
(114, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:50.234195', NULL, NULL),
(115, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:53.837750', NULL, NULL),
(116, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:20:56.843472', NULL, NULL),
(117, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:21:11.338058', NULL, NULL),
(118, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:21:14.149022', NULL, NULL),
(119, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:21:19.391380', NULL, NULL),
(120, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:21:26.128037', NULL, NULL),
(121, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 20:36:08.255841', 'demo_admin', NULL),
(122, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:37:19.474904', NULL, 80),
(123, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:37:54.206812', NULL, 81),
(124, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:38:31.158635', NULL, 87),
(125, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-13 20:40:42.375906', 'demo_admin', NULL),
(126, '203.0.113.50', 'WARNING', '[SIMULATION] Connection attempt denied on port 80', 'SIMULATION-firewall', '2026-12-13 20:41:41.723757', NULL, 87),
(127, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 06:51:36.188693', 'demo_admin', NULL),
(128, '2001:db8::1', 'WARNING', 'Login failed for user demo_admin', 'AUTH', '2026-12-14 10:09:36.171256', 'demo_admin', NULL),
(129, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 10:10:19.155684', 'demo_admin', NULL),
(130, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 11:14:12.843271', 'demo_admin', NULL),
(131, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 11:21:22.768924', 'demo_admin', NULL),
(132, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 11:46:34.965916', 'demo_admin', NULL),
(133, '2001:db8::1', 'WARNING', 'Login failed for user jwt_test_inconnu', 'AUTH', '2026-12-14 11:46:35.169456', 'jwt_test_inconnu', NULL),
(134, '2001:db8::1', 'INFO', 'Login successful for user demo_tester', 'AUTH', '2026-12-14 11:47:44.312300', 'demo_tester', NULL),
(135, '203.0.113.12', 'WARNING', 'Login failed for user jwt_test_inconnu', 'AUTH', '2026-12-14 11:47:44.551706', 'jwt_test_inconnu', NULL),
(136, '203.0.113.12', 'WARNING', 'Login failed for user jwt_test_inconnu', 'AUTH', '2026-12-14 11:47:44.691703', 'jwt_test_inconnu', NULL),
(137, '203.0.113.12', 'WARNING', 'Login failed for user jwt_test_inconnu', 'AUTH', '2026-12-14 11:47:44.846111', 'jwt_test_inconnu', NULL),
(138, '203.0.113.12', 'WARNING', 'Login failed for user jwt_test_inconnu', 'AUTH', '2026-12-14 11:47:44.993658', 'jwt_test_inconnu', NULL),
(139, '203.0.113.12', 'WARNING', 'Login failed for user jwt_test_inconnu', 'AUTH', '2026-12-14 11:47:45.149849', 'jwt_test_inconnu', NULL),
(140, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 11:49:34.894592', 'demo_admin', NULL),
(141, '2001:db8::1', 'INFO', 'Login successful for user demo_admin', 'AUTH', '2026-12-14 12:21:51.065259', 'demo_admin', NULL),
(142, '203.0.113.140', 'WARNING', '[SIMULATION] HTTP GET /products?id=1\' OR 1=1 --', 'SIMULATION-web', '2026-12-14 12:22:05.970359', NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `enabled` bit(1) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('ADMIN','ANALYST','USER') DEFAULT NULL,
  `username` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- RELATIONS POUR LA TABLE `users`:
--

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `email`, `enabled`, `password`, `role`, `username`) VALUES
(1, 'admin@pixelshield-demo.test', b'1', '$2a$10$NWjTE43WOtxxKIj52zxeoOksUDG.toZmi77.jOVNeX3YMStLjcCtq', 'ADMIN', 'demo_admin'),
(2, 'analyst@pixelshield-demo.test', b'1', '$2a$10$8nZLYwPF4jH89ghUBH1lX.0C5Vqj10x5GBd1SZ72oZGvjxOrNzu2y', 'ANALYST', 'demo_analyst'),
(6, 'user@pixelshield-demo.test', b'1', '$2a$10$gkkDO6kTJzk/vtqOR5WFve2Gfw3jcGYK4NyUqlNBN0TEDl/OplHjG', 'USER', 'demo_user');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `alerts`
--
ALTER TABLE `alerts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_alert_log` (`log_entry_id`);

--
-- Index pour la table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `blocked_ips`
--
ALTER TABLE `blocked_ips`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_blocked_ips_ip_active` (`ip_address`,`active`);

--
-- Index pour la table `logs`
--
ALTER TABLE `logs`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `alerts`
--
ALTER TABLE `alerts`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT pour la table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT pour la table `blocked_ips`
--
ALTER TABLE `blocked_ips`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `logs`
--
ALTER TABLE `logs`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=143;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `alerts`
--
ALTER TABLE `alerts`
  ADD CONSTRAINT `fk_alert_log` FOREIGN KEY (`log_entry_id`) REFERENCES `logs` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
