<?php
require_once __DIR__ . '/../../../core/bootstrap.php';

requireMethod('GET');
requireAdmin();

$orderId = cleanInt($_GET['orderId'] ?? '', 'Order ID', 1, 2147483647);
$order = getOrderDetail($orderId);

ok($order);