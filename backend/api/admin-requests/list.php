<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('GET');
requireAdmin();

ok(listPendingAdminRequests($pdo));
