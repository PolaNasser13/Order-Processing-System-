<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';
require __DIR__ . '/../../queries/bookInput.php';

requireMethod('POST');
requireAdmin();

$book = readBook();

if (!bookExists($book['isbn'])) {
    fail('Book not found.', 404);
}

if (!publisherExists($book['publisherId'])) {
    fail('Publisher not found.', 404);
}

$oldCover = getBookCoverPath($book['isbn']);
$book['cover'] = saveCover($book['isbn']);

try {
    updateBook($book);
} catch (Throwable $e) {
    deleteFileQuietly($book['cover']);
    throw $e;
}

if ($book['cover'] !== null && $oldCover && $oldCover !== $book['cover']) {
    deleteFileQuietly($oldCover);
}

ok(getBook($book['isbn']), 'Book updated');
