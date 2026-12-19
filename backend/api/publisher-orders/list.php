<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publisherOrders.php';

requireMethod('GET');
requireAdmin();

ok(getPublisherOrders($_GET['status'] ?? ''));
