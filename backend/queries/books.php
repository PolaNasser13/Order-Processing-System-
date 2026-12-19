<?php
function bookSelect()
{
    return "SELECT b.ISBN AS isbn, b.Title AS title, b.PublisherID AS publisherId,
                   p.PublisherName AS publisherName, b.PublicationYear AS publicationYear,
                   b.Price AS price, b.Category AS category, b.StockQuantity AS stockQuantity,
                   b.Threshold AS threshold, b.CoverImage AS coverImage,
                   (SELECT GROUP_CONCAT(a.AuthorName ORDER BY a.AuthorName SEPARATOR '|')
                    FROM Book_Authors ba
                    JOIN Authors a ON a.AuthorID = ba.AuthorID
                    WHERE ba.ISBN = b.ISBN) AS authors
            FROM Books b
            JOIN Publishers p ON p.PublisherID = b.PublisherID";
}

function showBook($row)
{
    return [
        'isbn' => $row['isbn'],
        'title' => $row['title'],
        'authors' => $row['authors'] ? explode('|', $row['authors']) : [],
        'publisherId' => (int) $row['publisherId'],
        'publisherName' => $row['publisherName'],
        'publicationYear' => $row['publicationYear'] === null ? null : (int) $row['publicationYear'],
        'price' => (float) $row['price'],
        'category' => $row['category'],
        'stockQuantity' => (int) $row['stockQuantity'],
        'threshold' => (int) $row['threshold'],
        'coverUrl' => bookCoverUrl($row['coverImage']),
    ];
}

function searchBooks($filters)
{
    $rules = [
        'isbn' => 'b.ISBN LIKE ?',
        'title' => 'b.Title LIKE ?',
        'publisher' => 'p.PublisherName LIKE ?',
        'author' => 'EXISTS (SELECT 1 FROM Book_Authors ba
                             JOIN Authors a ON a.AuthorID = ba.AuthorID
                             WHERE ba.ISBN = b.ISBN AND a.AuthorName LIKE ?)',
        'category' => 'b.Category = ?',
        'publicationYear' => 'b.PublicationYear = ?',
        'price' => 'b.Price = ?',
    ];
    $exact = ['category', 'publicationYear', 'price'];
    $sql = bookSelect() . ' WHERE 1 = 1';
    $values = [];

    foreach ($rules as $key => $rule) {
        $raw = $filters[$key] ?? '';
        if ($raw === '' || $raw === null) {
            continue;
        }

        $sql .= ' AND ' . $rule;
        if (in_array($key, $exact, true)) {
            $values[] = $raw;
        } elseif ($key === 'isbn') {
            $values[] = likeEscape($raw) . '%';
        } else {
            $values[] = '%' . likeEscape($raw) . '%';
        }
    }

    $query = db()->prepare($sql . ' ORDER BY b.Title, b.ISBN');
    $query->execute($values);

    return array_map('showBook', $query->fetchAll());
}

function getBook($isbn)
{
    $query = db()->prepare(bookSelect() . ' WHERE b.ISBN = ?');
    $query->execute([$isbn]);
    $row = $query->fetch();

    return $row ? showBook($row) : null;
}

function getBookCoverPath($isbn)
{
    $query = db()->prepare('SELECT CoverImage FROM Books WHERE ISBN = ?');
    $query->execute([$isbn]);
    $val = $query->fetchColumn();

    return $val ?: null;
}

function bookExists($isbn)
{
    $query = db()->prepare('SELECT 1 FROM Books WHERE ISBN = ?');
    $query->execute([$isbn]);

    return (bool) $query->fetch();
}

function publisherExists($publisherId)
{
    $query = db()->prepare('SELECT 1 FROM Publishers WHERE PublisherID = ?');
    $query->execute([$publisherId]);

    return (bool) $query->fetch();
}

function createBook($book)
{
    db()->beginTransaction();

    try {
        $query = db()->prepare('INSERT INTO Books (ISBN, Title, PublisherID, PublicationYear, Price,
                                                   Category, StockQuantity, Threshold, CoverImage)
                                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $query->execute([
            $book['isbn'], $book['title'], $book['publisherId'], $book['publicationYear'], $book['price'],
            $book['category'], $book['stockQuantity'], $book['threshold'], $book['cover'],
        ]);

        saveBookAuthors($book['isbn'], $book['authors']);
        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function updateBook($book)
{
    $skipStock = array_key_exists('originalStockQuantity', $book)
        && $book['originalStockQuantity'] !== null
        && $book['originalStockQuantity'] === $book['stockQuantity'];

    db()->beginTransaction();

    try {
        if ($skipStock) {
            $query = db()->prepare('UPDATE Books
                                    SET Title = ?, PublisherID = ?, PublicationYear = ?, Price = ?, Category = ?,
                                        Threshold = ?, CoverImage = COALESCE(?, CoverImage)
                                    WHERE ISBN = ?');
            $params = [
                $book['title'], $book['publisherId'], $book['publicationYear'], $book['price'], $book['category'],
                $book['threshold'], $book['cover'], $book['isbn'],
            ];
        } else {
            $query = db()->prepare('UPDATE Books
                                    SET Title = ?, PublisherID = ?, PublicationYear = ?, Price = ?, Category = ?,
                                        StockQuantity = ?, Threshold = ?, CoverImage = COALESCE(?, CoverImage)
                                    WHERE ISBN = ?');
            $params = [
                $book['title'], $book['publisherId'], $book['publicationYear'], $book['price'], $book['category'],
                $book['stockQuantity'], $book['threshold'], $book['cover'], $book['isbn'],
            ];
        }

        $query->execute($params);

        $del = db()->prepare('DELETE FROM Book_Authors WHERE ISBN = ?');
        $del->execute([$book['isbn']]);

        saveBookAuthors($book['isbn'], $book['authors']);
        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function saveBookAuthors($isbn, $names)
{
    foreach ($names as $name) {
        $query = db()->prepare('SELECT AuthorID FROM Authors WHERE AuthorName = ?');
        $query->execute([$name]);
        $authorId = $query->fetchColumn();

        if (!$authorId) {
            $query = db()->prepare('INSERT INTO Authors (AuthorName) VALUES (?)');
            $query->execute([$name]);
            $authorId = db()->lastInsertId();
        }

        $query = db()->prepare('INSERT INTO Book_Authors (ISBN, AuthorID) VALUES (?, ?)');
        $query->execute([$isbn, $authorId]);
    }
}
