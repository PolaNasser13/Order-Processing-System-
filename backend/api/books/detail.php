<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';

requireMethod('GET');
requireLogin();

$book = getBook($_GET['isbn'] ?? '');

if (!$book) {
    fail('Book not found.', 404);
}

ok($book);
