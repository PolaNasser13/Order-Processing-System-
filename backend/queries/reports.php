<?php

function getSalesReport($startDate, $endDate)
{
    $stmt = db()->prepare("
        SELECT COALESCE(SUM(Order_Items.Quantity), 0) AS totalCopies, COALESCE(SUM(Order_Items.Quantity * Order_Items.UnitPrice), 0) AS totalPrice
        FROM Customer_Orders
        JOIN Order_Items ON Order_Items.OrderID = Customer_Orders.OrderID
        WHERE Customer_Orders.OrderDate >= CONCAT(?, ' 00:00:00') AND Customer_Orders.OrderDate < DATE_ADD(CONCAT(?, ' 00:00:00'), INTERVAL 1 DAY)
    ");
    $stmt->execute([$startDate, $endDate]);
    $row = $stmt->fetch();

    if (!$row) {
        $row = ['totalCopies' => 0, 'totalPrice' => 0];
    }

    if (function_exists('toCents') && function_exists('fromCents')) {
        $totalPrice = fromCents(toCents($row['totalPrice']));
    } else {
        $totalPrice = (float) $row['totalPrice'];
    }

    return [
        'totalCopies' => (int) $row['totalCopies'],
        'totalPrice' => $totalPrice,
    ];
}

function getTopCustomersReport()
{
    $stmt = db()->prepare("
        SELECT Users.UserID, Users.Username, CONCAT(Users.FirstName, ' ', Users.LastName) AS customerName, Users.Email, COALESCE(SUM(Order_Items.Quantity), 0) AS totalCopies, COALESCE(SUM(Order_Items.Quantity * Order_Items.UnitPrice), 0) AS totalSpent
        FROM Customer_Orders
        JOIN Users ON Users.UserID = Customer_Orders.CustomerID
        JOIN Order_Items ON Order_Items.OrderID = Customer_Orders.OrderID
        WHERE Customer_Orders.OrderDate >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
        GROUP BY Users.UserID, Users.Username, Users.FirstName, Users.LastName, Users.Email
        ORDER BY totalSpent DESC, Users.UserID ASC
        LIMIT 5
    ");
    $stmt->execute();
    $rows = $stmt->fetchAll();

    $hasCents = function_exists('toCents') && function_exists('fromCents');
    $customers = [];
    foreach ($rows as $row) {
        $userId = (int) $row['UserID'];
        if ($hasCents) {
            $totalSpent = fromCents(toCents($row['totalSpent']));
        } else {
            $totalSpent = (float) $row['totalSpent'];
        }

        $customers[] = [
            'userId' => $userId,
            'customerId' => $userId,
            'username' => $row['Username'],
            'customerName' => $row['customerName'],
            'email' => $row['Email'],
            'totalCopies' => (int) $row['totalCopies'],
            'totalSpent' => $totalSpent,
            'totalAmount' => $totalSpent,
        ];
    }

    return $customers;
}

function getTopBooksReport($category)
{
    $stmt = db()->prepare("
        SELECT Books.ISBN, Books.Title, Books.Category, Books.CoverImage, COALESCE(SUM(Order_Items.Quantity), 0) AS copiesSold, COALESCE(SUM(Order_Items.Quantity * Order_Items.UnitPrice), 0) AS revenue
        FROM Books
        JOIN Order_Items ON Order_Items.ISBN = Books.ISBN
        JOIN Customer_Orders ON Customer_Orders.OrderID = Order_Items.OrderID
        WHERE Books.Category = ?
        GROUP BY Books.ISBN, Books.Title, Books.Category, Books.CoverImage
        ORDER BY copiesSold DESC, Books.Title ASC, Books.ISBN ASC
        LIMIT 3
    ");
    $stmt->execute([$category]);
    $rows = $stmt->fetchAll();

    $hasCents = function_exists('toCents') && function_exists('fromCents');
    $books = [];
    foreach ($rows as $row) {
        if ($hasCents) {
            $revenue = fromCents(toCents($row['revenue']));
        } else {
            $revenue = (float) $row['revenue'];
        }

        $coverUrl = null;
        if (function_exists('bookCoverUrl')) {
            $coverUrl = bookCoverUrl($row['CoverImage']);
        }

        $books[] = [
            'isbn' => $row['ISBN'],
            'title' => $row['Title'],
            'category' => $row['Category'],
            'coverUrl' => $coverUrl,
            'copiesSold' => (int) $row['copiesSold'],
            'revenue' => $revenue,
        ];
    }

    return $books;
}

function getBookOrdersCountReport($isbn)
{
    $stmt = db()->prepare("
        SELECT Title
        FROM Books
        WHERE ISBN = ?
        LIMIT 1
    ");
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
        'title' => $book['Title'],
        'orderCount' => (int) ($row['orderCount'] ?? 0),
    ];
}

function getPendingPublisherOrdersReport()
{
    $stmt = db()->prepare("
        SELECT PublisherOrderID, ISBN, Quantity, DATE_FORMAT(OrderDate, '%Y-%m-%d %H:%i:%s') AS orderDate
        FROM Publisher_Orders
        WHERE Status = 'Pending'
        ORDER BY OrderDate DESC, PublisherOrderID DESC
    ");
    $stmt->execute();
    $rows = $stmt->fetchAll();

    $orders = [];
    foreach ($rows as $row) {
        $orders[] = [
            'publisherOrderId' => (int) $row['PublisherOrderID'],
            'isbn' => $row['ISBN'],
            'quantity' => (int) $row['Quantity'],
            'orderDate' => $row['orderDate'],
        ];
    }

    return $orders;
}
