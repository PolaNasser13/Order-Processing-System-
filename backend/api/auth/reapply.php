<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$username = cleanUsername($in['username'] ?? '', 'signin');
$password = cleanPassword($in['password'] ?? '', 'signin');

$req = findAdminRequestByUsername($username);
$hash = $req ? $req['PasswordHash'] : dummyPasswordHash();
if (!$req || !password_verify($password, $hash)) {
    fail('Invalid username, password or account type', 403);
}

reapplyAdminRequest((int) $req['RequestID']);
ok(['status' => 'Pending'], 'Request resubmitted.');
