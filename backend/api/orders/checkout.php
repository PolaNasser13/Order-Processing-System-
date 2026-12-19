<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';
require __DIR__ . '/../../queries/orders.php';

requireMethod('POST');
$userId = requireClient();

$input = requestInput();
$cardNumber = cleanCardNumber($input['cardNumber'] ?? null);
$expiry = cleanExpiry($input['expiry'] ?? null);
unset($cardNumber, $expiry);

ok(placeOrder($userId));
