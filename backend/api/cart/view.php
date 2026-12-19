<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('GET');
$userId = requireClient();

$cartId = getCartId($userId);
$rows = getCartItems($cartId);

$items = [];
$totalCents = 0;

foreach ($rows as $row) {
    $unitCents = toCents($row['Price']);
    $quantity = (int) $row['Quantity'];
    $lineCents = $unitCents * $quantity;
    $totalCents += $lineCents;

    $items[] = [
        'isbn' => $row['ISBN'],
        'title' => $row['Title'],
        'category' => $row['Category'],
        'coverUrl' => bookCoverUrl($row['CoverImage']),
        'unitPrice' => fromCents($unitCents),
        'quantity' => $quantity,
        'stockQuantity' => (int) $row['StockQuantity'],
        'lineTotal' => fromCents($lineCents),
    ];
}

ok(['items' => $items, 'totalAmount' => fromCents($totalCents)]);
