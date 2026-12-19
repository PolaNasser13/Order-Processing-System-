<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('POST');
$userId = requireClient();
$input = jsonInput();

$isbn = trim((string) ($input['isbn'] ?? ''));
$quantity = (int) ($input['quantity'] ?? 0);

if (!preg_match('/^[0-9]{13}$/', $isbn)) {
    fail('ISBN must be 13 digits');
}
if ($quantity < 1) {
    fail('Quantity must be at least 1');
}

$book = getCartBook($isbn);
if (!$book) {
    fail('Book not found', 404);
}

$cartId = getCartId($userId);
$inCart = getCartQuantity($cartId, $isbn);
$newQuantity = $inCart + $quantity;

if ($newQuantity > (int) $book['StockQuantity']) {
    fail('Only ' . $book['StockQuantity'] . ' in stock', 409);
}

// the book is new in the cart, or we only raise its quantity
if ($inCart == 0) {
    insertCartItem($cartId, $isbn, $newQuantity);
} else {
    updateCartItemQuantity($cartId, $isbn, $newQuantity);
}

ok();
