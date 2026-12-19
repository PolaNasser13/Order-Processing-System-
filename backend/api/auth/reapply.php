<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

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

$req = findAdminRequestByUsername($username);
$hash = $req ? $req['PasswordHash'] : dummyPasswordHash();
if (!$req || !password_verify($password, $hash)) {
    fail('Invalid username, password or account type', 403);
}

reapplyAdminRequest((int) $req['RequestID']);
ok(['status' => 'Pending'], 'Request resubmitted.');
