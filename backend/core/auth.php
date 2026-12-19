<?php
function currentUserId()
{
    return isset($_SESSION['userId']) ? (int) $_SESSION['userId'] : 0;
}

function currentRole()
{
    return $_SESSION['role'] ?? '';
}

function loginSession($userId, $role)
{
    session_regenerate_id(true);
    $_SESSION['userId'] = (int) $userId;
    $_SESSION['role'] = $role;
}

function logoutSession()
{
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $params['path'],
            'domain' => $params['domain'],
            'secure' => $params['secure'],
            'httponly' => $params['httponly'],
            'samesite' => $params['samesite'],
        ]);
    }

    if (session_status() === PHP_SESSION_ACTIVE) {
        session_destroy();
    }
}

function requireLogin()
{
    $userId = currentUserId();
    if ($userId <= 0) {
        fail('Please sign in first', 401);
    }

    return $userId;
}

function requireClient()
{
    $userId = requireLogin();

    if (currentRole() !== 'Client') {
        fail('Clients only', 403);
    }

    return $userId;
}

function requireAdmin()
{
    $userId = requireLogin();

    if (currentRole() !== 'Admin') {
        fail('Admins only', 403);
    }

    return $userId;
}
