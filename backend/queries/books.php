<?php
function bookSelect()
{
    return "
        SELECT Books.ISBN, Books.Title, Books.PublisherID, Publishers.PublisherName, Books.PublicationYear, Books.Price, Books.Category, Books.StockQuantity, Books.Threshold, Books.CoverImage, (SELECT GROUP_CONCAT(Authors.AuthorName ORDER BY Authors.AuthorName SEPARATOR '|') FROM Book_Authors JOIN Authors ON Authors.AuthorID = Book_Authors.AuthorID WHERE Book_Authors.ISBN = Books.ISBN) AS authors
        FROM Books
        JOIN Publishers ON Publishers.PublisherID = Books.PublisherID
    ";
}

function showBook($row)
{
    $authors = [];
    if ($row['authors']) {
        $authors = explode('|', $row['authors']);
    }

    $publicationYear = null;
    if ($row['PublicationYear'] !== null) {
        $publicationYear = (int) $row['PublicationYear'];
    }

    return [
        'isbn' => $row['ISBN'],
        'title' => $row['Title'],
        'authors' => $authors,
        'publisherId' => (int) $row['PublisherID'],
        'publisherName' => $row['PublisherName'],
        'publicationYear' => $publicationYear,
        'price' => (float) $row['Price'],
        'category' => $row['Category'],
        'stockQuantity' => (int) $row['StockQuantity'],
        'threshold' => (int) $row['Threshold'],
        'coverUrl' => bookCoverUrl($row['CoverImage']),
    ];
}

function searchBooks($filters)
{
    $sql = bookSelect() . " WHERE 1 = 1";
    $values = [];

    $isbn = $filters['isbn'] ?? '';
    if ($isbn !== '' && $isbn !== null) {
        $sql .= " AND Books.ISBN LIKE ?";
        $values[] = likeEscape($isbn) . '%';
    }

    $title = $filters['title'] ?? '';
    if ($title !== '' && $title !== null) {
        $sql .= " AND Books.Title LIKE ?";
        $values[] = '%' . likeEscape($title) . '%';
    }

    $publisher = $filters['publisher'] ?? '';
    if ($publisher !== '' && $publisher !== null) {
        $sql .= " AND Publishers.PublisherName LIKE ?";
        $values[] = '%' . likeEscape($publisher) . '%';
    }

    $author = $filters['author'] ?? '';
    if ($author !== '' && $author !== null) {
        $sql .= " AND Books.ISBN IN (SELECT Book_Authors.ISBN FROM Book_Authors JOIN Authors ON Authors.AuthorID = Book_Authors.AuthorID WHERE Authors.AuthorName LIKE ?)";
        $values[] = '%' . likeEscape($author) . '%';
    }

    $category = $filters['category'] ?? '';
    if ($category !== '' && $category !== null) {
        $sql .= " AND Books.Category = ?";
        $values[] = $category;
    }

    $publicationYear = $filters['publicationYear'] ?? '';
    if ($publicationYear !== '' && $publicationYear !== null) {
        $sql .= " AND Books.PublicationYear = ?";
        $values[] = $publicationYear;
    }

    $price = $filters['price'] ?? '';
    if ($price !== '' && $price !== null) {
        $sql .= " AND Books.Price = ?";
        $values[] = $price;
    }

    $sql .= " ORDER BY Books.Title, Books.ISBN";

    $query = db()->prepare($sql);
    $query->execute($values);
    $rows = $query->fetchAll();

    $books = [];
    foreach ($rows as $row) {
        $books[] = showBook($row);
    }

    return $books;
}

function getBook($isbn)
{
    $query = db()->prepare(bookSelect() . " WHERE Books.ISBN = ?");
    $query->execute([$isbn]);
    $row = $query->fetch();

    if (!$row) {
        return null;
    }

    return showBook($row);
}

function getBookCoverPath($isbn)
{
    $query = db()->prepare("
        SELECT CoverImage
        FROM Books
        WHERE ISBN = ?
    ");
    $query->execute([$isbn]);
    $val = $query->fetchColumn();

    if (!$val) {
        return null;
    }

    return $val;
}

function bookExists($isbn)
{
    $query = db()->prepare("
        SELECT 1
        FROM Books
        WHERE ISBN = ?
    ");
    $query->execute([$isbn]);

    return (bool) $query->fetch();
}

function publisherExists($publisherId)
{
    $query = db()->prepare("
        SELECT 1
        FROM Publishers
        WHERE PublisherID = ?
    ");
    $query->execute([$publisherId]);

    return (bool) $query->fetch();
}

function createBook($book)
{
    db()->beginTransaction();

    try {
        $query = db()->prepare("
            INSERT INTO Books (ISBN, Title, PublisherID, PublicationYear, Price, Category, StockQuantity, Threshold, CoverImage)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $query->execute([$book['isbn'], $book['title'], $book['publisherId'], $book['publicationYear'], $book['price'], $book['category'], $book['stockQuantity'], $book['threshold'], $book['cover']]);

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
            $query = db()->prepare("
                UPDATE Books
                SET Title = ?, PublisherID = ?, PublicationYear = ?, Price = ?, Category = ?, Threshold = ?, CoverImage = COALESCE(?, CoverImage)
                WHERE ISBN = ?
            ");
            $params = [$book['title'], $book['publisherId'], $book['publicationYear'], $book['price'], $book['category'], $book['threshold'], $book['cover'], $book['isbn']];
        } else {
            $query = db()->prepare("
                UPDATE Books
                SET Title = ?, PublisherID = ?, PublicationYear = ?, Price = ?, Category = ?, StockQuantity = ?, Threshold = ?, CoverImage = COALESCE(?, CoverImage)
                WHERE ISBN = ?
            ");
            $params = [$book['title'], $book['publisherId'], $book['publicationYear'], $book['price'], $book['category'], $book['stockQuantity'], $book['threshold'], $book['cover'], $book['isbn']];
        }

        $query->execute($params);

        $del = db()->prepare("
            DELETE FROM Book_Authors
            WHERE ISBN = ?
        ");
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
        $query = db()->prepare("
            SELECT AuthorID
            FROM Authors
            WHERE AuthorName = ?
        ");
        $query->execute([$name]);
        $authorId = $query->fetchColumn();

        if (!$authorId) {
            $query = db()->prepare("
                INSERT INTO Authors (AuthorName)
                VALUES (?)
            ");
            $query->execute([$name]);
            $authorId = db()->lastInsertId();
        }

        $query = db()->prepare("
            INSERT INTO Book_Authors (ISBN, AuthorID)
            VALUES (?, ?)
        ");
        $query->execute([$isbn, $authorId]);
    }
}
