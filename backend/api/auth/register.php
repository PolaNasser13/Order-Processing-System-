<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$accountType = cleanEnum($in['accountType'] ?? '', ['Client', 'Admin'], 'Account type');
$username = cleanUsername($in['username'] ?? '', 'signup');
$password = cleanPassword($in['password'] ?? '', 'signup');
$firstName = cleanName($in['firstName'] ?? '', 'First name');
$lastName = cleanName($in['lastName'] ?? '', 'Last name');
$email = cleanEmail($in['email'] ?? '');
$phone = cleanPhone($in['phone'] ?? '');
$shippingAddress = $accountType === 'Client'
    ? cleanAddress($in['shippingAddress'] ?? '', 'Shipping address')
    : null;

$data = [
    'username' => $username,
    'passwordHash' => password_hash($password, PASSWORD_DEFAULT),
    'firstName' => $firstName,
    'lastName' => $lastName,
    'email' => $email,
    'phone' => $phone,
    'shippingAddress' => $shippingAddress,
];

if ($accountType === 'Client') {
    if (usernameOrEmailTaken($username, $email)) {
        fail('Username or email is already in use.', 409);
    }

    try {
        $userId = createClient($data);
    } catch (PDOException $e) {
        if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
            fail('Username or email is already in use.', 409);
        }
        throw $e;
    }

    loginSession($userId, 'Client');
    ok([
        'user' => [
            'userId' => $userId,
            'role' => 'Client',
            'firstName' => $firstName,
            'lastName' => $lastName,
            'email' => $email,
            'phone' => $phone,
            'shippingAddress' => $shippingAddress,
            'profileImage' => '',
        ],
        'message' => 'Client account created.',
    ], 'Client account created.');
}

$firstAdminId = createFirstAdminIfOpen($data);
if ($firstAdminId > 0) {
    loginSession($firstAdminId, 'Admin');
    ok([
        'user' => [
            'userId' => $firstAdminId,
            'role' => 'Admin',
            'firstName' => $firstName,
            'lastName' => $lastName,
            'email' => $email,
            'phone' => $phone,
            'shippingAddress' => null,
            'profileImage' => '',
        ],
        'message' => 'First Admin account created.',
    ], 'First Admin account created.');
}

if (adminRequestConflict($username, $email)) {
    fail('Username or email is already used by an account or request.', 409);
}

try {
    createAdminRequest($data);
} catch (PDOException $e) {
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        fail('Username or email is already used by an account or request.', 409);
    }
    throw $e;
}

ok([
    'status' => 'Pending',
    'decisionNote' => '',
    'message' => 'Registration request submitted. An existing Admin must approve your account before sign in.',
], 'Registration request submitted.');
