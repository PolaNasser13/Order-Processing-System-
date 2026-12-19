<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/orders.php';

requireMethod('GET');
$userId = requireClient();

// the user id always comes from the session, so a client sees only his own orders
$orderId = (int) ($_GET['orderId'] ?? 0);

if ($orderId > 0) {
    $order = getClientOrder($orderId, $userId);
    if (!$order) {
        fail('Order not found', 404);
    }
    $orders = [$order];
} else {
    $orders = getClientOrders($userId);
}

$result = [];

foreach ($orders as $order) {
    $items = [];
    $totalAmount = 0;

    foreach (getClientOrderItems($order['OrderID']) as $row) {
        $unitPrice = (float) $row['UnitPrice'];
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
            'quantity' => $quantity,
            'unitPrice' => $unitPrice,
            'lineTotal' => round($lineTotal, 2),
        ];
    }

    $result[] = [
        'orderId' => (int) $order['OrderID'],
        'customerId' => (int) $userId,
        'orderDate' => $order['OrderDate'],
        'shippingAddress' => $order['ShippingAddress'],
        'totalAmount' => round($totalAmount, 2),
        'items' => $items,
    ];
}

ok($result);
