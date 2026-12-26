<?php
require __DIR__ . '/../core/bootstrap.php';
require __DIR__ . '/../queries/system.php';

requireMethod('GET');
ok(dbPing());
