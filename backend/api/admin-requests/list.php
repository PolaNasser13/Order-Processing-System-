<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('GET');
requireAdmin();

ok(listPendingAdminRequests());
