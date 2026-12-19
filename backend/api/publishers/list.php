<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publishers.php';

requireMethod('GET');
requireAdmin();

ok(getPublishers());
