<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('POST');
$userId = requireClient();

$input = requestInput();
$isbn = cleanIsbn($input['isbn'] ?? '', true, true);
$quantity = cleanInt($input['quantity'] ?? null, 'Quantity', 1, 100000);

updateCartItem($userId, $isbn, $quantity);
ok();
