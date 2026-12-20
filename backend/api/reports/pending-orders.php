<?php
require_once __DIR__ . '/../../../core/bootstrap.php';

requireMethod('GET');
requireAdmin();

ok(getPendingPublisherOrdersReport());