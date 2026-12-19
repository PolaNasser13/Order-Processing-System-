<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';
require __DIR__ . '/bookInput.php';

requireMethod('POST');
requireAdmin();

$book = readBook();

if (bookExists($book['isbn'])) {
    fail('A book with this ISBN already exists.');
}

if (!publisherExists($book['publisherId'])) {
    fail('Publisher not found.');
}

$book['cover'] = saveCover();
createBook($book);

ok(getBook($book['isbn']), 'Book added');
