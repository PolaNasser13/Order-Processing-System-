<?php
require_once __DIR__ . '/../../../core/bootstrap.php';

requireMethod('GET');
requireAdmin();

$isbn = cleanIsbn($_GET['isbn'] ?? '', true, true);
ok(getBookOrdersCountReport($isbn));