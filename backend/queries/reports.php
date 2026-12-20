<?php

function getSalesReport($startDate, $endDate)
{
    $stmt = db()->prepare("
        SELECT
            COALESCE(SUM(oi.Quantity), 0) AS totalCopies,
            COALESCE(SUM(oi.Quantity * oi.UnitPrice), 0) AS totalPrice
        FROM Customer_Orders o
        INNER JOIN Order_Items oi ON oi.OrderID = o.OrderID
        WHERE o.OrderDate >= CONCAT(?, ' 00:00:00')
          AND o.OrderDate < DATE_ADD(CONCAT(?, ' 00:00:00'), INTERVAL 1 DAY)
    ");
    $stmt->execute([$startDate, $endDate]);
    $row = $stmt->fetch() ?: ['totalCopies' => 0, 'totalPrice' => 0];

    $totalPrice = function_exists('toCents') && function_exists('fromCents')
        ? fromCents(toCents($row['totalPrice']))
        : (float) $row['totalPrice'];

    return [
        'totalCopies' => (int) $row['totalCopies'],
        'totalPrice' => $totalPrice,
    ];
}

function getTopCustomersReport()
{
    $stmt = db()->prepare("
        SELECT
            u.UserID AS userId,
            u.Username AS username,
            CONCAT(u.FirstName, ' ', u.LastName) AS customerName,
            u.Email AS email,
            COALESCE(SUM(oi.Quantity), 0) AS totalCopies,
            COALESCE(SUM(oi.Quantity * oi.UnitPrice), 0) AS totalSpent
        FROM Customer_Orders o
        INNER JOIN Users u ON u.UserID = o.CustomerID
        INNER JOIN Order_Items oi ON oi.OrderID = o.OrderID
        WHERE o.OrderDate >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
        GROUP BY u.UserID
        ORDER BY totalSpent DESC, u.UserID ASC
        LIMIT 5
    ");
    $stmt->execute();

    $hasCents = function_exists('toCents') && function_exists('fromCents');

    return array_map(static function ($row) use ($hasCents) {
        $userId = (int) $row['userId'];
        $totalSpent = $hasCents
            ? fromCents(toCents($row['totalSpent']))
            : (float) $row['totalSpent'];

        return [
            'userId' => $userId,
            'customerId' => $userId,
            'username' => $row['username'],
            'customerName' => $row['customerName'],
            'email' => $row['email'],
            'totalCopies' => (int) $row['totalCopies'],
            'totalSpent' => $totalSpent,
            'totalAmount' => $totalSpent,
        ];
    }, $stmt->fetchAll());
}

function getTopBooksReport($category)
{
    $stmt = db()->prepare("
        SELECT
            b.ISBN AS isbn,
            b.Title AS title,
            b.Category AS category,
            b.CoverImage AS coverImage,
            COALESCE(SUM(oi.Quantity), 0) AS copiesSold,
            COALESCE(SUM(oi.Quantity * oi.UnitPrice), 0) AS revenue
        FROM Books b
        INNER JOIN Order_Items oi ON oi.ISBN = b.ISBN
        INNER JOIN Customer_Orders o ON o.OrderID = oi.OrderID
        WHERE b.Category = ?
        GROUP BY b.ISBN
        ORDER BY copiesSold DESC, b.Title ASC, b.ISBN ASC
        LIMIT 3
    ");
    $stmt->execute([$category]);

    $hasCents = function_exists('toCents') && function_exists('fromCents');

    return array_map(static function ($row) use ($hasCents) {
        $revenue = $hasCents
            ? fromCents(toCents($row['revenue']))
            : (float) $row['revenue'];

        return [
            'isbn' => $row['isbn'],
            'title' => $row['title'],
            'category' => $row['category'],
            'coverUrl' => function_exists('bookCoverUrl') ? bookCoverUrl($row['coverImage']) : null,
            'copiesSold' => (int) $row['copiesSold'],
            'revenue' => $revenue,
        ];
    }, $stmt->fetchAll());
}

function getBookOrdersCountReport($isbn)
{
    $stmt = db()->prepare("SELECT Title AS title FROM Books WHERE ISBN = ? LIMIT 1");
    $stmt->execute([$isbn]);
    $book = $stmt->fetch();
    if (!$book) {
        return null;
    }

    $countStmt = db()->prepare("
        SELECT COUNT(*) AS orderCount
        FROM Publisher_Orders
        WHERE ISBN = ?
    ");
    $countStmt->execute([$isbn]);
    $row = $countStmt->fetch();

    return [
        'isbn' => $isbn,
        'title' => $book['title'],
        'orderCount' => (int) ($row['orderCount'] ?? 0),
    ];
}

function getPendingPublisherOrdersReport()
{
    $stmt = db()->prepare("
        SELECT
            PublisherOrderID AS publisherOrderId,
            ISBN AS isbn,
            Quantity AS quantity,
            DATE_FORMAT(OrderDate, '%Y-%m-%d %H:%i:%s') AS orderDate
        FROM Publisher_Orders
        WHERE Status = 'Pending'
        ORDER BY OrderDate DESC, PublisherOrderID DESC
    ");
    $stmt->execute();

    return array_map(static function ($row) {
        return [
            'publisherOrderId' => (int) $row['publisherOrderId'],
            'isbn' => $row['isbn'],
            'quantity' => (int) $row['quantity'],
            'orderDate' => $row['orderDate'],
        ];
    }, $stmt->fetchAll());
}