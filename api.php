<?php
/**
 * REST Authentication API Controller (api.php)
 * Handles registration, login, session persistence, logout, and health checks
 * backed by XAMPP Apache + PHP 8.2 + MySQL (`auth_db.users`).
 */

require_once __DIR__ . '/config.php';

header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Parse JSON body for POST requests
$input = [];
if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        $input = $decoded;
    } else {
        $input = $_POST;
    }
}

try {
    $pdo = getDBConnection();
} catch (Throwable $e) {
    sendJson([
        'success' => false,
        'message' => 'Database connection failed: ' . $e->getMessage(),
    ], 500);
}

switch ($action) {
    case 'health':
        $countStmt = $pdo->query('SELECT COUNT(*) AS total FROM users');
        $row = $countStmt->fetch();
        sendJson([
            'success'    => true,
            'status'     => 'online',
            'database'   => DB_NAME,
            'userCount'  => (int)($row['total'] ?? 0),
            'phpVersion' => PHP_VERSION,
            'timestamp'  => date('c'),
        ]);
        break;

    case 'register':
        if ($method !== 'POST') {
            sendJson(['success' => false, 'message' => 'Method not allowed.'], 405);
        }

        $name     = trim((string)($input['name'] ?? ''));
        $email    = strtolower(trim((string)($input['email'] ?? '')));
        $phone    = trim((string)($input['phone'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $city     = trim((string)($input['city'] ?? 'Pakistan')) ?: 'Pakistan';

        if ($name === '' || $email === '' || $password === '') {
            sendJson(['success' => false, 'message' => 'Name, email, and password are required.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            sendJson(['success' => false, 'message' => 'Please enter a valid email address.'], 400);
        }

        if (strlen($password) < 6) {
            sendJson(['success' => false, 'message' => 'Password must be at least 6 characters.'], 400);
        }

        $checkStmt = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1');
        $checkStmt->execute([$email]);
        if ($checkStmt->fetch()) {
            sendJson(['success' => false, 'message' => 'An account with this email already exists.'], 409);
        }

        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $insertStmt = $pdo->prepare(
            'INSERT INTO users (name, email, phone, password, city) VALUES (?, ?, ?, ?, ?)'
        );
        $insertStmt->execute([$name, $email, $phone, $passwordHash, $city]);
        $newId = (int)$pdo->lastInsertId();

        $userStmt = $pdo->prepare(
            'SELECT id, name, email, phone, city, created_at FROM users WHERE id = ? LIMIT 1'
        );
        $userStmt->execute([$newId]);
        $created = $userStmt->fetch();

        sendJson([
            'success' => true,
            'message' => 'Account registered successfully.',
            'user'    => formatUserRow($created),
        ], 201);
        break;

    case 'login':
        if ($method !== 'POST') {
            sendJson(['success' => false, 'message' => 'Method not allowed.'], 405);
        }

        $email    = strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        $remember = !empty($input['remember']);

        if ($email === '' || $password === '') {
            sendJson(['success' => false, 'message' => 'Email and password are required.'], 400);
        }

        $stmt = $pdo->prepare(
            'SELECT id, name, email, phone, password, city, created_at FROM users WHERE LOWER(email) = ? LIMIT 1'
        );
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            sendJson(['success' => false, 'message' => 'Invalid email or password.'], 401);
        }

        if ($remember) {
            $lifetime = 30 * 24 * 60 * 60;
            setcookie(session_name(), session_id(), time() + $lifetime, '/');
        }

        $safeUser = formatUserRow($user);
        $safeUser['remember'] = $remember;
        $_SESSION['user'] = $safeUser;

        sendJson([
            'success' => true,
            'message' => 'Authentication successful.',
            'user'    => $safeUser,
        ]);
        break;

    case 'session':
        if (!empty($_SESSION['user']) && is_array($_SESSION['user'])) {
            sendJson([
                'success' => true,
                'user'    => $_SESSION['user'],
            ]);
        }
        sendJson(['success' => false, 'user' => null], 200);
        break;

    case 'logout':
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();
        sendJson(['success' => true, 'message' => 'Signed out successfully.']);
        break;

    default:
        sendJson([
            'success' => false,
            'message' => 'Unknown API action.',
        ], 404);
}

/**
 * Formats a database user record for JSON API output without exposing password hashes.
 */
function formatUserRow(array $row): array
{
    $createdFormatted = !empty($row['created_at'])
        ? date('M j, Y', strtotime($row['created_at']))
        : date('M j, Y');

    return [
        'id'        => (int)$row['id'],
        'name'      => $row['name'],
        'email'     => $row['email'],
        'phone'     => !empty($row['phone']) ? $row['phone'] : 'N/A',
        'city'      => !empty($row['city']) ? $row['city'] : 'Pakistan',
        'createdAt' => $createdFormatted,
    ];
}
