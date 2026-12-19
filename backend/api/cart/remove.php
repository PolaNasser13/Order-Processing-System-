<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('POST');
$userId = requireClient();
$input = jsonInput();

$isbn = trim((string) ($input['isbn'] ?? ''));

if (!preg_match('/^[0-9]{13}$/', $isbn)) {
    fail('ISBN must be 13 digits');
}

deleteCartItem(getCartId($userId), $isbn);
ok();
