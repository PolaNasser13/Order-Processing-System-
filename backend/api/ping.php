<?php
require __DIR__ . '/../core/bootstrap.php';

db()->query('SELECT 1');
ok(['status' => 'alive']);
