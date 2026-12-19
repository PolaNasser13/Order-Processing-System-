<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('GET');
$userId = requireClient();

$cartId = getCartId($userId);
$rows = getCartItems($cartId);

$items = [];
$totalAmount = 0;

foreach ($rows as $row) {
    $unitPrice = (float) $row['Price'];
    $quantity = (int) $row['Quantity'];
    $lineTotal = $unitPrice * $quantity;

    $totalAmount = $totalAmount + $lineTotal;

    // CoverImage is saved relative to the uploads folder, null if the book has no cover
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
