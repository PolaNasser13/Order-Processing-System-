<?php
require_once __DIR__ . '/../../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/reports.php';

requireMethod('GET');
requireAdmin();

$range = cleanDateRange($_GET['startDate'] ?? '', $_GET['endDate'] ?? '');
$report = getSalesReport($range['startDate'], $range['endDate']);

ok($report);