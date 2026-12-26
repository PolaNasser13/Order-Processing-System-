<?php
function getPublishers()
{
    $stmt = db()->query("
        SELECT PublisherID, PublisherName, Address, Phone
        FROM Publishers
        ORDER BY PublisherName
    ");
    $rows = $stmt->fetchAll();

    $publishers = [];
    foreach ($rows as $row) {
        $publishers[] = [
            'publisherId' => (int) $row['PublisherID'],
            'publisherName' => $row['PublisherName'],
            'address' => $row['Address'],
            'phone' => $row['Phone'],
        ];
    }

    return $publishers;
}

function getPublisher($publisherId)
{
    $stmt = db()->prepare("
        SELECT PublisherID, PublisherName, Address, Phone
        FROM Publishers
        WHERE PublisherID = ?
    ");
    $stmt->execute([$publisherId]);
    $row = $stmt->fetch();

    if (!$row) {
        return null;
    }

    return [
        'publisherId' => (int) $row['PublisherID'],
        'publisherName' => $row['PublisherName'],
        'address' => $row['Address'],
        'phone' => $row['Phone'],
    ];
}

function addPublisher($publisher)
{
    $stmt = db()->prepare("
        INSERT INTO Publishers (PublisherName, Address, Phone)
        VALUES (?, ?, ?)
    ");
    $stmt->execute([$publisher['publisherName'], $publisher['address'], $publisher['phone']]);

    return (int) db()->lastInsertId();
}

function updatePublisher($publisherId, $publisher)
{
    $stmt = db()->prepare("
        UPDATE Publishers
        SET PublisherName = ?, Address = ?, Phone = ?
        WHERE PublisherID = ?
    ");
    $stmt->execute([$publisher['publisherName'], $publisher['address'], $publisher['phone'], $publisherId]);
}
