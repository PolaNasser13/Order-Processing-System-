<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/books.php';

requireMethod('GET');
requireLogin();

$filters = [
    'isbn' => cleanIsbn($_GET['isbn'] ?? '', false, false),
    'title' => cleanText($_GET['title'] ?? '', 'Title', false, 100, true),
    'author' => cleanText($_GET['author'] ?? '', 'Author', false, 100, true),
    'publisher' => cleanText($_GET['publisher'] ?? '', 'Publisher', false, 100, true),
    'category' => cleanCategory($_GET['category'] ?? '', false),
    'publicationYear' => cleanYear($_GET['publicationYear'] ?? '', false),
    'price' => cleanPrice($_GET['price'] ?? '', false),
];

ok(searchBooks($filters));
