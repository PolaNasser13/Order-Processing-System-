<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$username = cleanUsername($in['username'] ?? '', 'signin');
$password = cleanPassword($in['password'] ?? '', 'signin');

$req = findAdminRequestByUsername($pdo, $username);
$dummyHash = '$2y$10$usesomesillystringfore7hLuam/.QzIts.pGVU6.rgWYWRMurphy';
if (!$req || !password_verify($password, $req['PasswordHash'] ?? $dummyHash)) {
    fail('Invalid username, password or account type', 403);
}

if ($req['Status'] !== 'Rejected') {
    fail('Only rejected requests can be reapplied.', 409);
}

$taken = usernameOrEmailTaken($pdo, $req['Username'], $req['Email']);
if ($taken['taken']) {
    fail('Username or email is no longer available.', 409);
}

reapplyAdminRequest($pdo, (int) $req['RequestID']);
ok(['status' => 'Pending'], 'Request resubmitted.');
