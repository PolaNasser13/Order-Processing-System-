<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publisherOrders.php';

requireMethod('POST');
requireAdmin();

$order = confirmPublisherOrder((int) (jsonInput()['publisherOrderId'] ?? 0));

if (!$order) {
    fail('Order cannot be confirmed.');
}

ok($order, 'Order confirmed');
