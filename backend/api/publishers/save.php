<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/publishers.php';

requireMethod('POST');
requireAdmin();

$input = requestInput();
$rawId = array_key_exists('publisherId', $input) ? $input['publisherId'] : null;
$publisherId = ($rawId === null) ? null : cleanInt($rawId, 'Publisher ID', 1, 4294967295);

$publisher = [
    'publisherName' => cleanText($input['publisherName'] ?? '', 'Publisher name', true, 150),
    'address' => cleanAddress($input['address'] ?? '', 'Address'),
    'phone' => cleanPhone($input['phone'] ?? ''),
];

if ($publisherId !== null) {
    if (!getPublisher($publisherId)) {
        fail('Publisher not found.', 404);
    }

    updatePublisher($publisherId, $publisher);
} else {
    $publisherId = addPublisher($publisher);
}

ok(getPublisher($publisherId), 'Publisher saved');
