<?php
/**
 * Database Configuration & Session Initialization (config.php)
 * Connects Nexus Auth to XAMPP MySQL (`auth_db`) and automatically
 * provisions the database, `users` table, and demo accounts on first run.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_NAME', getenv('DB_NAME') ?: 'auth_db');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
define('DB_CHARSET', 'utf8mb4');

/**
 * Ensures database, table, and demo accounts exist, then returns PDO connection.
 */
function getDBConnection(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    // Connect without dbname first so fresh XAMPP setups auto-create auth_db
    $serverDsn = sprintf('mysql:host=%s;charset=%s', DB_HOST, DB_CHARSET);
    $bootstrapPdo = new PDO($serverDsn, DB_USER, DB_PASS, $options);
    $bootstrapPdo->exec(
        sprintf(
            'CREATE DATABASE IF NOT EXISTS `%s` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci',
            DB_NAME
        )
    );

    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `users` (
            `id` INT(11) NOT NULL AUTO_INCREMENT,
            `name` VARCHAR(100) NOT NULL,
            `email` VARCHAR(191) NOT NULL,
            `phone` VARCHAR(30) DEFAULT "",
            `password` VARCHAR(255) NOT NULL,
            `city` VARCHAR(100) DEFAULT "Pakistan",
            `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uniq_users_email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    seedDemoUsersIfEmpty($pdo);
    return $pdo;
}

/**
 * Seeds the 4 default test accounts if the users table is empty.
 */
function seedDemoUsersIfEmpty(PDO $pdo): void
{
    $count = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ($count > 0) {
        return;
    }

    $demos = [
        ['Muhammad Ali Khan', 'ali.khan@gmail.com', '+92 300 1234567', 'Pakistan@123', 'Karachi, Sindh'],
        ['Fatima Noor Ahmed', 'fatima.ahmed@yahoo.com', '+92 321 7654321', 'Lahore@2026', 'Lahore, Punjab'],
        ['Bilal Tariq Chaudhry', 'bilal.tariq@gmail.com', '+92 333 9876543', 'Islamabad@786', 'Islamabad, ICT'],
        ['Ayesha Siddiqui', 'ayesha.siddiqui@outlook.com', '+92 345 5551234', 'Peshawar@99', 'Peshawar, KPK'],
    ];

    $stmt = $pdo->prepare(
        'INSERT INTO users (name, email, phone, password, city) VALUES (?, ?, ?, ?, ?)'
    );

    foreach ($demos as [$name, $email, $phone, $plainPassword, $city]) {
        $stmt->execute([
            $name,
            $email,
            $phone,
            password_hash($plainPassword, PASSWORD_BCRYPT),
            $city,
        ]);
    }
}

/**
 * Sends a standardized JSON response and exits.
 */
function sendJson(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}
