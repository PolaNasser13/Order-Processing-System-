<?php
require_once __DIR__ . '/../../../core/bootstrap.php';
require_once __DIR__ . '/../../../queries/adminOrders.php';

requireMethod('GET');
requireAdmin();

$userId = cleanInt($_GET['userId'] ?? '', 'Customer ID', 1, 4294967295);
$data = getCustomerWithOrders($userId);

ok($data);