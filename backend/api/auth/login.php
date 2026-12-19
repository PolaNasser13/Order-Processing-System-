<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$accountType = cleanEnum($in['accountType'] ?? '', ['Client', 'Admin'], 'Account type');
$username = cleanUsername($in['username'] ?? '', 'signin');
$password = cleanPassword($in['password'] ?? '', 'signin');

$user = findUserByUsername($pdo, $username);
$dummyHash = '$2y$10$usesomesillystringfore7hLuam/.QzIts.pGVU6.rgWYWRMurphy';
$hashToVerify = $user['PasswordHash'] ?? $dummyHash;
$validPassword = password_verify($password, $hashToVerify);

if (!$user || !$validPassword || $user['Role'] !== $accountType) {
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
