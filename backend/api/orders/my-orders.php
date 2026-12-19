<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/orders.php';

function parseOrderId($value)
{
    if (is_int($value)) {
        return ($value >= 1 && $value <= 4294967295) ? $value : null;
    }

    if (is_string($value) && preg_match('/\A[1-9][0-9]*\z/', $value)) {
        if (strlen($value) > 10) {
            return null;
        }
        $intValue = (int) $value;
        if ((string) $intValue !== $value) {
            return null;
        }
        return ($intValue >= 1 && $intValue <= 4294967295) ? $intValue : null;
    }

    return null;
}

requireMethod('GET');
$userId = requireClient();

if (array_key_exists('orderId', $_GET)) {
    $orderId = parseOrderId($_GET['orderId']);
    if ($orderId === null) {
        fail('Order ID must be a positive integer', 400);
    }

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
