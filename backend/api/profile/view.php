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
    'username' => $user['Username'],
    'role' => $user['Role'],
    'firstName' => $user['FirstName'],
    'lastName' => $user['LastName'],
    'email' => $user['Email'],
    'phone' => $user['Phone'],
    'shippingAddress' => $user['ShippingAddress'],
    'profileImage' => $user['ProfileImage'] ?? '',
]);
