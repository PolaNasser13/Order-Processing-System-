<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publisherOrders.php';

requireMethod('GET');
requireAdmin();

$rawStatus = $_GET['status'] ?? '';
$status = ($rawStatus === '') ? '' : cleanEnum($rawStatus, ['Pending', 'Confirmed'], 'Status');

ok(getPublisherOrders($status));
