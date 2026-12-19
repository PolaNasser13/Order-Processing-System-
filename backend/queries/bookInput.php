<?php
function readBook()
{
    $input = requestInput();

    $origStock = null;
    if (array_key_exists('originalStockQuantity', $input) && $input['originalStockQuantity'] !== null && $input['originalStockQuantity'] !== '') {
        $origStock = cleanInt($input['originalStockQuantity'], 'Original stock quantity', 0, 100000);
    }

    return [
        'isbn' => cleanIsbn($input['isbn'] ?? '', true, true),
        'title' => cleanText($input['title'] ?? '', 'Title', true, 200),
        'publisherId' => cleanInt($input['publisherId'] ?? null, 'Publisher', 1, 4294967295),
        'publicationYear' => cleanYear($input['publicationYear'] ?? '', false),
        'price' => cleanPrice($input['price'] ?? '', true),
        'category' => cleanCategory($input['category'] ?? '', true),
        'stockQuantity' => cleanInt($input['stockQuantity'] ?? null, 'Stock quantity', 0, 100000),
        'originalStockQuantity' => $origStock,
        'threshold' => cleanInt($input['threshold'] ?? null, 'Threshold', 0, 100000),
        'authors' => readAuthors($input['authors'] ?? null),
    ];
}

function readAuthors($names)
{
    if (!is_array($names)) {
        abort('At least one author is required.', 400);
    }

    $clean = [];
    foreach ($names as $name) {
        if (is_string($name) && trim($name) === '') {
            continue;
        }

        $author = cleanName($name, 'Author');
        $clean[strtolower($author)] = $author;
    }

    if (!$clean) {
        abort('At least one author is required.', 400);
    }

    return array_values($clean);
}

function saveCover($isbn)
{
    if (empty($_FILES['cover']) || ($_FILES['cover']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    return saveUploadedImage($_FILES['cover'], 'books', $isbn);
}
