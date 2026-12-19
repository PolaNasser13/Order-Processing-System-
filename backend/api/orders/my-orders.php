<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';
require __DIR__ . '/../../queries/orders.php';

requireMethod('GET');
$userId = requireClient();

$role = getCartUserRole($userId);
if ($role === false) {
    logoutSession();
    fail('Please sign in first', 401);
}
if ($role !== 'Client') {
    fail('Clients only', 403);
}

if (array_key_exists('orderId', $_GET)) {
    $orderId = cleanInt($_GET['orderId'], 'Order ID', 1, 4294967295);
    $order = getClientOrder($orderId, $userId);
    if (!$order) {
        fail('Order not found', 404);
    }
    $orders = [$order];
} else {
    $orders = getClientOrders($userId);
}

$orderIds = [];
foreach ($orders as $order) {
    $orderIds[] = (int) $order['OrderID'];
}
$itemsByOrder = getItemsForOrders($orderIds);

$result = [];
foreach ($orders as $order) {
    $id = (int) $order['OrderID'];
    $items = [];
    $totalCents = 0;

    foreach ($itemsByOrder[$id] ?? [] as $row) {
        $unitCents = toCents($row['UnitPrice']);
        $quantity = (int) $row['Quantity'];
        $lineCents = $unitCents * $quantity;
        $totalCents += $lineCents;

        $items[] = [
            'isbn' => $row['ISBN'],
            'title' => $row['Title'],
            'category' => $row['Category'],
            'coverUrl' => bookCoverUrl($row['CoverImage']),
            'quantity' => $quantity,
            'unitPrice' => fromCents($unitCents),
            'lineTotal' => fromCents($lineCents),
        ];
    }

    $result[] = [
        'orderId' => $id,
        'customerId' => (int) $userId,
        'orderDate' => $order['OrderDate'],
        'shippingAddress' => $order['ShippingAddress'],
        'totalAmount' => fromCents($totalCents),
        'items' => $items,
    ];
}

ok($result);
