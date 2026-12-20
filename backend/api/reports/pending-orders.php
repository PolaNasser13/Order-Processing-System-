<?php
require_once __DIR__ . '/../../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/reports.php';

requireMethod('GET');
requireAdmin();

ok(getPendingPublisherOrdersReport());