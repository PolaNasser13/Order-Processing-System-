<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publisherOrders.php';

requireMethod('POST');
requireAdmin();

$input = requestInput();
$publisherOrderId = cleanInt($input['publisherOrderId'] ?? null, 'Publisher order ID', 1, 4294967295);

ok(confirmPublisherOrder($publisherOrderId), 'Order confirmed');
