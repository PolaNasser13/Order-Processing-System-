<?php
function getPublishers()
{
    $sql = 'SELECT PublisherID AS publisherId, PublisherName AS publisherName,
                   Address AS address, Phone AS phone
            FROM Publishers
            ORDER BY PublisherName';
    $rows = db()->query($sql)->fetchAll();

    foreach ($rows as $i => $row) {
        $rows[$i]['publisherId'] = (int) $row['publisherId'];
    }

    return $rows;
}

function getPublisher($publisherId)
{
    $query = db()->prepare('SELECT PublisherID AS publisherId, PublisherName AS publisherName,
                                   Address AS address, Phone AS phone
                            FROM Publishers
                            WHERE PublisherID = ?');
    $query->execute([$publisherId]);
    $row = $query->fetch();

    if (!$row) {
        return null;
    }

    $row['publisherId'] = (int) $row['publisherId'];
    return $row;
}

function addPublisher($publisher)
{
    $query = db()->prepare('INSERT INTO Publishers (PublisherName, Address, Phone) VALUES (?, ?, ?)');
    $query->execute([$publisher['publisherName'], $publisher['address'], $publisher['phone']]);

    return (int) db()->lastInsertId();
}

function updatePublisher($publisherId, $publisher)
{
    $query = db()->prepare('UPDATE Publishers SET PublisherName = ?, Address = ?, Phone = ?
                            WHERE PublisherID = ?');
    $query->execute([$publisher['publisherName'], $publisher['address'], $publisher['phone'], $publisherId]);
}
