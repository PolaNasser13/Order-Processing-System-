<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('POST');
$userId = requireClient();

$input = requestInput();
$isbn = cleanIsbn($input['isbn'] ?? '', true, true);

deleteCartItem(getCartId($userId), $isbn);
ok();
