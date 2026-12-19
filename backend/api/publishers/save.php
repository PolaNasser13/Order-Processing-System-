<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publishers.php';

requireMethod('POST');
requireAdmin();

$input = jsonInput();
$publisherId = (int) ($input['publisherId'] ?? 0);
$publisher = [
    'publisherName' => trim((string) ($input['publisherName'] ?? '')),
    'address' => trim((string) ($input['address'] ?? '')),
    'phone' => trim((string) ($input['phone'] ?? '')),
];
$text = "/^[A-Za-z0-9 .,:;'\"!?&()\\-\\/#+]+$/";

if (!preg_match($text, $publisher['publisherName']) || strlen($publisher['publisherName']) > 150) {
    fail('Publisher name is required, English characters only, 150 characters or fewer.');
}

if (!preg_match($text, $publisher['address']) || strlen($publisher['address']) < 5 || strlen($publisher['address']) > 200) {
    fail('Address must be 5 to 200 English characters.');
}

if (!preg_match('/^\d{10,15}$/', $publisher['phone'])) {
    fail('Enter 10 to 15 digits.');
}

if ($publisherId) {
    if (!getPublisher($publisherId)) {
        fail('Publisher not found.', 404);
    }

    updatePublisher($publisherId, $publisher);
} else {
    $publisherId = addPublisher($publisher);
}

ok(getPublisher($publisherId), 'Publisher saved');
