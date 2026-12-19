<?php
require_once __DIR__ . '/../../core/bootstrap.php';
if (file_exists(__DIR__ . '/../../queries/cart.php')) {
    require_once __DIR__ . '/../../queries/cart.php';
}

requireMethod('POST');

$userId = currentUserId();
$role = currentRole();

if ($userId !== null && $role === 'Client' && function_exists('clearCartForUser')) {
    clearCartForUser($userId);
}

logoutSession();
ok([], 'Signed out.');
