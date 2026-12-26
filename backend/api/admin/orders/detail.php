<?php
require_once __DIR__ . '/../../../core/bootstrap.php';
require_once __DIR__ . '/../../../queries/adminOrders.php';

requireMethod('GET');
requireAdmin();

$orderId = cleanInt($_GET['orderId'] ?? '', 'Order ID', 1, 4294967295);
$order = getOrderDetail($orderId);

ok($order);