<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';

requireMethod('GET');
requireLogin();

$isbn = cleanIsbn($_GET['isbn'] ?? '', true, true);
$book = getBook($isbn);

if (!$book) {
    fail('Book not found.', 404);
}

ok($book);
