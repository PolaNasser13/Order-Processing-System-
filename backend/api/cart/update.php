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
$input = is_array($input) ? $input : [];

$isbn = trim((string) ($input['isbn'] ?? ''));
$rawQuantity = array_key_exists('quantity', $input) ? $input['quantity'] : null;
$quantity = parseCartInt($rawQuantity, 1, 100000);

if (!preg_match('/^[0-9]{13}$/', $isbn)) {
    fail('ISBN must be 13 digits');
}
if ($quantity === null) {
    fail('Quantity must be an integer between 1 and 100000');
}

$book = getCartBook($isbn);
if (!$book) {
    fail('Book not found', 404);
}

$cartId = getCartId($userId);
if (getCartQuantity($cartId, $isbn) == 0) {
    fail('This book is not in your cart', 404);
}

if ($quantity > (int) $book['StockQuantity']) {
    fail('Only ' . $book['StockQuantity'] . ' in stock', 409);
}

updateCartItemQuantity($cartId, $isbn, $quantity);
ok();
