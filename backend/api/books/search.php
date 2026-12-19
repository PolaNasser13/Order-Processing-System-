<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';

requireMethod('GET');
requireLogin();

ok(searchBooks($_GET));
