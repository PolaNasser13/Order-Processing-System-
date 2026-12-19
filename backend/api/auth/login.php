<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$accountType = cleanEnum($in['accountType'] ?? '', ['Client', 'Admin'], 'Account type');
$rawUsername = $in['username'] ?? '';
$rawPassword = $in['password'] ?? '';

if (!is_string($rawUsername) || !is_string($rawPassword)) {
    fail('Invalid username or password', 400);
}

try {
    $username = cleanUsername($rawUsername, 'signin');
    $password = cleanPassword($rawPassword, 'signin');
} catch (RuntimeException $e) {
    password_verify('x', dummyPasswordHash());
    fail('Invalid username, password or account type', 403);
}

$user = findUserByUsername($username);
$hash = $user ? $user['PasswordHash'] : dummyPasswordHash();
$valid = password_verify($password, $hash);

if (!$user || !$valid || $user['Role'] !== $accountType) {
    fail('Invalid username, password or account type', 403);
}

$userId = (int) $user['UserID'];
loginSession($userId, $user['Role']);

ok([
    'userId' => $userId,
    'role' => $user['Role'],
    'firstName' => $user['FirstName'],
    'lastName' => $user['LastName'],
    'profileImage' => $user['ProfileImage'] ?? '',
], 'Signed in.');
