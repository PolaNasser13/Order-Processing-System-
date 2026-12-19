<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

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

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$payload = [
    'username' => $username,
    'passwordHash' => $passwordHash,
    'firstName' => $firstName,
    'lastName' => $lastName,
    'email' => $email,
    'phone' => $phone,
    'shippingAddress' => $shippingAddress,
];

if ($accountType === 'Client') {
    $taken = usernameOrEmailTaken($pdo, $username, $email);
    if ($taken['taken']) {
        fail('Username or email is already in use.', 409);
    }

    try {
        $userId = createClient($pdo, $payload);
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

$firstAdminId = createFirstAdminIfOpen($pdo, $payload);
if ($firstAdminId !== null) {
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

$existingReq = findAdminRequestByUsername($pdo, $username);
if ($existingReq) {
    fail('An Admin registration request already exists for this username or email.', 409);
}

try {
    createAdminRequest($pdo, $payload);
} catch (PDOException $e) {
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        fail('An Admin registration request already exists for this username or email.', 409);
    }
    throw $e;
}

ok([
    'status' => 'Pending',
    'decisionNote' => '',
    'message' => 'Registration request submitted. An existing Admin must approve your account before sign in.',
], 'Registration request submitted.');
