<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('GET');
$userId = requireLogin();

$user = findUserById($pdo, $userId);
if (!$user) {
    logoutSession();
    fail('Session expired', 401);
}

ok([
    'userId' => (int) $user['UserID'],
    'role' => $user['Role'],
    'firstName' => $user['FirstName'],
    'lastName' => $user['LastName'],
    'profileImage' => $user['ProfileImage'] ?? '',
]);
