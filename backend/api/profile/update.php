<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$userId = requireLogin();
$in = requestInput();

$current = findUserById($pdo, $userId);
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

$passwordRaw = (string) ($in['password'] ?? '');
$newPasswordHash = $passwordRaw !== ''
    ? password_hash(cleanPassword($passwordRaw, 'signup'), PASSWORD_DEFAULT)
    : null;

$taken = usernameOrEmailTaken($pdo, $current['Username'], $email, $userId);
if ($taken['taken']) {
    fail('Email is already in use.', 409);
}

$newImageRel = null;
if (!empty($_FILES['profileImage']) && ($_FILES['profileImage']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $newImageRel = saveUploadedImage($_FILES['profileImage'], 'users', 'u' . $userId);
}

$oldImageRel = $current['ProfileImage'] ?? null;

$pdo->beginTransaction();
try {
    updateUserProfile($pdo, $userId, [
        'firstName' => $firstName,
        'lastName' => $lastName,
        'email' => $email,
        'phone' => $phone,
        'shippingAddress' => $shippingAddress,
    ], $newPasswordHash);

    if ($newImageRel !== null) {
        setProfileImage($pdo, $userId, $newImageRel);
    }
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($newImageRel !== null && function_exists('deleteFileQuietly')) {
        deleteFileQuietly($newImageRel);
    }
    throw $e;
}

if ($newImageRel !== null && $oldImageRel && $oldImageRel !== $newImageRel && function_exists('deleteFileQuietly')) {
    deleteFileQuietly($oldImageRel);
}

$updated = findUserById($pdo, $userId);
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
