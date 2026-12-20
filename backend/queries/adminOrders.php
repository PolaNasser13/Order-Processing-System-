<?php

function searchCustomers($q = '')
{
    $q = trim((string) $q);
    $sql = "
        SELECT
            u.UserID AS userId,
            u.Username AS username,
            u.FirstName AS firstName,
            u.LastName AS lastName,
            CONCAT(u.FirstName, ' ', u.LastName) AS fullName,
            u.Email AS email,
            u.Phone AS phone,
            u.ShippingAddress AS shippingAddress,
            u.ProfileImage AS profileImage,
            COUNT(o.OrderID) AS orderCount
        FROM Users u
        LEFT JOIN Customer_Orders o ON o.CustomerID = u.UserID
        WHERE u.Role = 'Client'
    ";

    $params = [];
    if ($q !== '') {
        $escaped = '%' . likeEscape($q) . '%';
        $sql .= "
            AND (
                u.FirstName LIKE ? ESCAPE '\\\\'
                OR u.LastName LIKE ? ESCAPE '\\\\'
                OR CONCAT(u.FirstName, ' ', u.LastName) LIKE ? ESCAPE '\\\\'
                OR u.Username LIKE ? ESCAPE '\\\\'
                OR u.Email LIKE ? ESCAPE '\\\\'
            )
        ";
        $params = [$escaped, $escaped, $escaped, $escaped, $escaped];
    }

    $sql .= "
        GROUP BY u.UserID
        ORDER BY u.FirstName ASC, u.LastName ASC, u.UserID ASC
    ";

    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    return array_map(static function ($row) {
        return [
            'userId' => (int) $row['userId'],
            'username' => $row['username'],
            'firstName' => $row['firstName'],
            'lastName' => $row['lastName'],
            'fullName' => $row['fullName'],
            'email' => $row['email'],
            'phone' => $row['phone'],
            'shippingAddress' => $row['shippingAddress'],
            'profileImage' => $row['profileImage'],
            'orderCount' => (int) $row['orderCount'],
        ];
    }, $rows);
}

function getCustomerWithOrders($userId)
{
    $stmt = db()->prepare("
        SELECT
            UserID AS userId,
            Username AS username,
            FirstName AS firstName,
            LastName AS lastName,
            CONCAT(FirstName, ' ', LastName) AS fullName,
            Email AS email,
            Phone AS phone,
            ShippingAddress AS shippingAddress,
            ProfileImage AS profileImage,
            Role AS role
        FROM Users
        WHERE UserID = ?
        LIMIT 1
    ");
    $stmt->execute([(int) $userId]);
    $customer = $stmt->fetch();

    if (!$customer || $customer['role'] !== 'Client') {
        abort('Customer not found.', 404);
    }

    unset($customer['role']);
    $customer['userId'] = (int) $customer['userId'];

    $ordersStmt = db()->prepare("
        SELECT
            o.OrderID AS orderId,
            DATE_FORMAT(o.OrderDate, '%Y-%m-%d %H:%i:%s') AS orderDate,
            o.ShippingAddress AS shippingAddress,
            COALESCE(SUM(oi.Quantity), 0) AS totalItems,
            COALESCE(SUM(oi.Quantity * oi.UnitPrice), 0) AS totalAmount
        FROM Customer_Orders o
        LEFT JOIN Order_Items oi ON oi.OrderID = o.OrderID
        WHERE o.CustomerID = ?
        GROUP BY o.OrderID
        ORDER BY o.OrderDate DESC, o.OrderID DESC
    ");
    $ordersStmt->execute([(int) $userId]);
    $orders = array_map(static function ($row) {
        return [
            'orderId' => (int) $row['orderId'],
            'orderDate' => $row['orderDate'],
            'shippingAddress' => $row['shippingAddress'],
            'totalItems' => (int) $row['totalItems'],
            'totalAmount' => (float) $row['totalAmount'],
        ];
    }, $ordersStmt->fetchAll());

    return [
        'customer' => $customer,
        'orders' => $orders,
    ];
}

function getOrderDetail($orderId)
{
    $stmt = db()->prepare("
        SELECT
            o.OrderID AS orderId,
            o.CustomerID AS customerId,
            CONCAT(u.FirstName, ' ', u.LastName) AS customerName,
            DATE_FORMAT(o.OrderDate, '%Y-%m-%d %H:%i:%s') AS orderDate,
            o.ShippingAddress AS shippingAddress
        FROM Customer_Orders o
        INNER JOIN Users u ON u.UserID = o.CustomerID
        WHERE o.OrderID = ?
        LIMIT 1
    ");
    $stmt->execute([(int) $orderId]);
    $order = $stmt->fetch();

    if (!$order) {
        abort('Order not found.', 404);
    }

    $itemsStmt = db()->prepare("
        SELECT
            oi.ISBN AS isbn,
            b.CoverImage AS coverImage,
            b.Title AS title,
            b.Category AS category,
            oi.Quantity AS quantity,
            oi.UnitPrice AS unitPrice
        FROM Order_Items oi
        INNER JOIN Books b ON b.ISBN = oi.ISBN
        WHERE oi.OrderID = ?
        ORDER BY b.Title ASC, oi.ISBN ASC
    ");
    $itemsStmt->execute([(int) $orderId]);

    $totalCents = 0;
    $items = [];
    foreach ($itemsStmt->fetchAll() as $row) {
        $qty = (int) $row['quantity'];
        $unitCents = toCents($row['unitPrice']);
        $lineCents = $qty * $unitCents;
        $totalCents += $lineCents;

        $coverUrl = function_exists('bookCoverUrl') ? bookCoverUrl($row['coverImage']) : null;

        $items[] = [
            'isbn' => $row['isbn'],
            'title' => $row['title'],
            'category' => $row['category'],
            'coverUrl' => $coverUrl,
            'quantity' => $qty,
            'unitPrice' => fromCents($unitCents),
            'lineTotal' => fromCents($lineCents),
        ];
    }

    return [
        'orderId' => (int) $order['orderId'],
        'customerId' => (int) $order['customerId'],
        'customerName' => $order['customerName'],
        'orderDate' => $order['orderDate'],
        'shippingAddress' => $order['shippingAddress'],
        'totalAmount' => fromCents($totalCents),
        'items' => $items,
    ];
}