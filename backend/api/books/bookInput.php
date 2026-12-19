<?php
// reads and checks the book sent by the form (create.php and update.php)

function readBook()
{
    // a book with a cover comes as a form, a book without a cover comes as json
    $input = $_POST ?: jsonInput();
    $text = "/^[A-Za-z0-9 .,:;'\"!?&()\\-\\/#+]+$/";

    $book = [
        'isbn' => trim((string) ($input['isbn'] ?? '')),
        'title' => trim((string) ($input['title'] ?? '')),
        'publisherId' => (int) ($input['publisherId'] ?? 0),
        'publicationYear' => trim((string) ($input['publicationYear'] ?? '')),
        'price' => trim((string) ($input['price'] ?? '')),
        'category' => (string) ($input['category'] ?? ''),
        'stockQuantity' => trim((string) ($input['stockQuantity'] ?? '')),
        'threshold' => trim((string) ($input['threshold'] ?? '')),
        'authors' => is_array($input['authors'] ?? null) ? $input['authors'] : [],
    ];

    if (!preg_match('/^\d{13}$/', $book['isbn'])) {
        fail('ISBN must be exactly 13 digits.');
    }

    if (!preg_match($text, $book['title']) || strlen($book['title']) > 200) {
        fail('Title is required, English characters only, 200 characters or fewer.');
    }

    if ($book['publisherId'] < 1) {
        fail('Publisher is required.');
    }

    if (!in_array($book['category'], ['Science', 'Art', 'Religion', 'History', 'Geography'], true)) {
        fail('Select a valid category.');
    }

    if ($book['publicationYear'] === '') {
        $book['publicationYear'] = null;
    } elseif (!preg_match('/^\d{4}$/', $book['publicationYear'])
        || $book['publicationYear'] < 1450 || $book['publicationYear'] > date('Y') + 1) {
        fail('Enter a year from 1450 to ' . (date('Y') + 1) . '.');
    }

    if (!preg_match('/^\d+(\.\d{1,2})?$/', $book['price']) || $book['price'] <= 0 || $book['price'] > 99999.99) {
        fail('Price must be more than 0 and 99999.99 or less, with up to 2 decimals.');
    }

    foreach (['stockQuantity' => 'Stock quantity', 'threshold' => 'Threshold'] as $key => $label) {
        if (!preg_match('/^\d{1,6}$/', $book[$key]) || $book[$key] > 100000) {
            fail($label . ' must be a whole number from 0 to 100000.');
        }
    }

    $book['authors'] = readAuthors($book['authors']);

    return $book;
}

function readAuthors($names)
{
    $clean = [];

    foreach ($names as $name) {
        $name = trim(preg_replace('/\s+/', ' ', (string) $name));

        if ($name === '') {
            continue;
        }

        if (!preg_match("/^[A-Za-z '.-]+$/", $name) || strlen($name) > 50) {
            fail('Each author must be 50 characters or fewer, English letters only.');
        }

        $clean[strtolower($name)] = $name;
    }

    if (!$clean) {
        fail('At least one author is required.');
    }

    return array_values($clean);
}

// returns the saved path, or null when no cover was sent
function saveCover()
{
    if (empty($_FILES['cover']) || $_FILES['cover']['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    $file = $_FILES['cover'];

    if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 2 * 1024 * 1024) {
        fail('Cover must be 2 MB or smaller.');
    }

    $types = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $type = mime_content_type($file['tmp_name']);

    if (!isset($types[$type])) {
        fail('Cover must be a JPEG, PNG, or WebP image.');
    }

    $name = 'book-' . bin2hex(random_bytes(8)) . '.' . $types[$type];
    move_uploaded_file($file['tmp_name'], __DIR__ . '/../../../uploads/books/' . $name);

    return 'uploads/books/' . $name;
}
