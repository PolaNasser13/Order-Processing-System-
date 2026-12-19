<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';
require __DIR__ . '/bookInput.php';

requireMethod('POST');
requireAdmin();

$book = readBook();

if (!bookExists($book['isbn'])) {
    fail('Book not found.', 404);
}

if (!publisherExists($book['publisherId'])) {
    fail('Publisher not found.');
}

$book['cover'] = saveCover();
updateBook($book);

ok(getBook($book['isbn']), 'Book updated');
