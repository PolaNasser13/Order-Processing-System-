<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$userId = requireLogin();
$in = requestInput();

$current = findUserById($userId);
if (!$current) {
    logoutSession();
    fail('Session expired', 401);
}

$firstName = cleanName($in['firstName'] ?? '', 'First name');
$lastName = cleanName($in['lastName'] ?? '', 'Last name');
$email = cleanEmail($in['email'] ?? '');
$phone = cleanPhone($in['phone'] ?? '');
$shippingAddress = $current['Role'] === 'Client'
    ? cleanAddress($in['shippingAddress'] ?? '', 'Shipping address')
    : null;

$rawPassword = $in['password'] ?? '';
$newPasswordHash = null;
if ($rawPassword !== '') {
    $newPasswordHash = password_hash(cleanPassword($rawPassword, 'signup'), PASSWORD_DEFAULT);
}

if (usernameOrEmailTaken($current['Username'], $email, $userId)) {
    fail('Email is already in use.', 409);
}

$newImage = null;
if (!empty($_FILES['profileImage']) && ($_FILES['profileImage']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $newImage = saveUploadedImage($_FILES['profileImage'], 'users', 'u' . $userId);
}

$oldImage = $current['ProfileImage'] ?? null;

try {
    updateUserProfile($userId, [
        'firstName' => $firstName,
        'lastName' => $lastName,
        'email' => $email,
        'phone' => $phone,
        'shippingAddress' => $shippingAddress,
        'passwordHash' => $newPasswordHash,
        'profileImage' => $newImage,
    ]);
} catch (Throwable $e) {
    deleteFileQuietly($newImage);
    throw $e;
}

if ($newImage !== null && $oldImage && $oldImage !== $newImage) {
    deleteFileQuietly($oldImage);
}

$updated = findUserById($userId);
ok([
    'userId' => (int) $updated['UserID'],
    'username' => $updated['Username'],
    'role' => $updated['Role'],
    'firstName' => $updated['FirstName'],
    'lastName' => $updated['LastName'],
    'email' => $updated['Email'],
    'phone' => $updated['Phone'],
    'shippingAddress' => $updated['ShippingAddress'],
    'profileImage' => $updated['ProfileImage'] ?? '',
], 'Profile updated.');
