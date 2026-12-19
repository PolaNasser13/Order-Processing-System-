<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';
require __DIR__ . '/../../queries/bookInput.php';

requireMethod('POST');
requireAdmin();

$book = readBook();

if (bookExists($book['isbn'])) {
    fail('A book with this ISBN already exists.', 409);
}

if (!publisherExists($book['publisherId'])) {
    fail('Publisher not found.', 404);
}

$book['cover'] = saveCover($book['isbn']);

try {
    createBook($book);
} catch (Throwable $e) {
    deleteFileQuietly($book['cover']);
    throw $e;
}

ok(getBook($book['isbn']), 'Book added');
