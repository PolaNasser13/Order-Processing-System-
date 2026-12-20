<?php
require_once __DIR__ . '/../../../core/bootstrap.php';

requireMethod('GET');
requireAdmin();

$userId = cleanInt($_GET['userId'] ?? '', 'Customer ID', 1, 2147483647);
$data = getCustomerWithOrders($userId);

ok($data);