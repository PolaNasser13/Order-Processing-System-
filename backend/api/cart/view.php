<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('GET');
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

$cartId = getCartId($userId);
$rows = getCartItems($cartId);

$items = [];
$totalAmount = 0;

foreach ($rows as $row) {
    $unitPrice = (float) $row['Price'];
    $quantity = (int) $row['Quantity'];
    $lineTotal = $unitPrice * $quantity;

    $totalAmount = $totalAmount + $lineTotal;

    $coverUrl = null;
    if ($row['CoverImage']) {
        $coverUrl = '/uploads/' . $row['CoverImage'];
    }

    $items[] = [
        'isbn' => $row['ISBN'],
        'title' => $row['Title'],
        'category' => $row['Category'],
        'coverUrl' => $coverUrl,
        'unitPrice' => $unitPrice,
        'quantity' => $quantity,
        'stockQuantity' => (int) $row['StockQuantity'],
        'lineTotal' => round($lineTotal, 2),
    ];
}

ok(['items' => $items, 'totalAmount' => round($totalAmount, 2)]);
