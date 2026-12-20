<?php
require_once __DIR__ . '/../../../../core/bootstrap.php';
require_once __DIR__ . '/../../../queries/adminOrders.php';

requireMethod('GET');
requireAdmin();

$q = cleanText($_GET['q'] ?? '', 'Search query', false, 120, true);
$customers = searchCustomers($q);

ok($customers);