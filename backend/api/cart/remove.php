<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('POST');
$userId = requireClient();

$validUserId = parseCartInt($userId, 1, 4294967295);
if ($validUserId === null) {
    fail('Please sign in first', 401);
}
$userRole = getCartUserRole($validUserId);
if ($userRole === false) {
    fail('Please sign in first', 401);
}
if ($userRole !== 'Client') {
    fail('Clients only', 403);
}
$userId = $validUserId;

$input = jsonInput();

$isbn = trim((string) ($input['isbn'] ?? ''));

if (!preg_match('/^[0-9]{13}$/', $isbn)) {
    fail('ISBN must be 13 digits');
}

deleteCartItem(getCartId($userId), $isbn);
ok();
