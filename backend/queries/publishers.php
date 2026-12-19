<?php

function getPublishers()
{
    $sql = 'SELECT PublisherID AS publisherId, PublisherName AS publisherName,
                   Address AS address, Phone AS phone
            FROM Publishers
            ORDER BY PublisherName';

    return db()->query($sql)->fetchAll();
}

function getPublisher($publisherId)
{
    $query = db()->prepare('SELECT PublisherID AS publisherId, PublisherName AS publisherName,
                                   Address AS address, Phone AS phone
                            FROM Publishers
                            WHERE PublisherID = ?');
    $query->execute([$publisherId]);

    return $query->fetch() ?: null;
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
