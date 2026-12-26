<?php

function searchCustomers($q = '')
{
    $q = trim((string) $q);
    $sql = "
        SELECT Users.UserID, Users.Username, Users.FirstName, Users.LastName, CONCAT(Users.FirstName, ' ', Users.LastName) AS fullName, Users.Email, Users.Phone, Users.ShippingAddress, Users.ProfileImage, COUNT(Customer_Orders.OrderID) AS orderCount
        FROM Users
        LEFT JOIN Customer_Orders ON Customer_Orders.CustomerID = Users.UserID
        WHERE Users.Role = 'Client'
    ";

    $params = [];
    if ($q !== '') {
        $escaped = '%' . likeEscape($q) . '%';
        $sql .= "
            AND (
                Users.FirstName LIKE ? ESCAPE '\\\\'
                OR Users.LastName LIKE ? ESCAPE '\\\\'
                OR CONCAT(Users.FirstName, ' ', Users.LastName) LIKE ? ESCAPE '\\\\'
                OR Users.Username LIKE ? ESCAPE '\\\\'
                OR Users.Email LIKE ? ESCAPE '\\\\'
            )
        ";
        $params = [$escaped, $escaped, $escaped, $escaped, $escaped];
    }

    $sql .= "
        GROUP BY Users.UserID, Users.Username, Users.FirstName, Users.LastName, Users.Email, Users.Phone, Users.ShippingAddress, Users.ProfileImage
        ORDER BY Users.FirstName ASC, Users.LastName ASC, Users.UserID ASC
    ";

    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $customers = [];
    foreach ($rows as $row) {
        $customers[] = [
            'userId' => (int) $row['UserID'],
            'username' => $row['Username'],
            'firstName' => $row['FirstName'],
            'lastName' => $row['LastName'],
            'fullName' => $row['fullName'],
            'email' => $row['Email'],
            'phone' => $row['Phone'],
            'shippingAddress' => $row['ShippingAddress'],
            'profileImage' => $row['ProfileImage'],
            'orderCount' => (int) $row['orderCount'],
        ];
    }

    return $customers;
}

function getCustomerWithOrders($userId)
{
    $stmt = db()->prepare("
        SELECT UserID, Username, FirstName, LastName, CONCAT(FirstName, ' ', LastName) AS fullName, Email, Phone, ShippingAddress, ProfileImage, Role
        FROM Users
        WHERE UserID = ?
        LIMIT 1
    ");
    $stmt->execute([(int) $userId]);
    $row = $stmt->fetch();

    if (!$row || $row['Role'] !== 'Client') {
        abort('Customer not found.', 404);
    }

    $customer = [
        'userId' => (int) $row['UserID'],
        'username' => $row['Username'],
        'firstName' => $row['FirstName'],
        'lastName' => $row['LastName'],
        'fullName' => $row['fullName'],
        'email' => $row['Email'],
        'phone' => $row['Phone'],
        'shippingAddress' => $row['ShippingAddress'],
        'profileImage' => $row['ProfileImage'],
    ];

    $ordersStmt = db()->prepare("
        SELECT Customer_Orders.OrderID, DATE_FORMAT(Customer_Orders.OrderDate, '%Y-%m-%d %H:%i:%s') AS orderDate, Customer_Orders.ShippingAddress, COALESCE(SUM(Order_Items.Quantity), 0) AS totalItems, COALESCE(SUM(Order_Items.Quantity * Order_Items.UnitPrice), 0) AS totalAmount
        FROM Customer_Orders
        LEFT JOIN Order_Items ON Order_Items.OrderID = Customer_Orders.OrderID
        WHERE Customer_Orders.CustomerID = ?
        GROUP BY Customer_Orders.OrderID, Customer_Orders.OrderDate, Customer_Orders.ShippingAddress
        ORDER BY Customer_Orders.OrderDate DESC, Customer_Orders.OrderID DESC
    ");
    $ordersStmt->execute([(int) $userId]);
    $orderRows = $ordersStmt->fetchAll();

    $orders = [];
    foreach ($orderRows as $orderRow) {
        $orders[] = [
            'orderId' => (int) $orderRow['OrderID'],
            'orderDate' => $orderRow['orderDate'],
            'shippingAddress' => $orderRow['ShippingAddress'],
            'totalItems' => (int) $orderRow['totalItems'],
            'totalAmount' => (float) $orderRow['totalAmount'],
        ];
    }

    return [
        'customer' => $customer,
        'orders' => $orders,
    ];
}

function getOrderDetail($orderId)
{
    $stmt = db()->prepare("
        SELECT Customer_Orders.OrderID, Customer_Orders.CustomerID, CONCAT(Users.FirstName, ' ', Users.LastName) AS customerName, DATE_FORMAT(Customer_Orders.OrderDate, '%Y-%m-%d %H:%i:%s') AS orderDate, Customer_Orders.ShippingAddress
        FROM Customer_Orders
        JOIN Users ON Users.UserID = Customer_Orders.CustomerID
        WHERE Customer_Orders.OrderID = ?
        LIMIT 1
    ");
    $stmt->execute([(int) $orderId]);
    $order = $stmt->fetch();

    if (!$order) {
        abort('Order not found.', 404);
    }

    $itemsStmt = db()->prepare("
        SELECT Order_Items.ISBN, Books.CoverImage, Books.Title, Books.Category, Order_Items.Quantity, Order_Items.UnitPrice
        FROM Order_Items
        JOIN Books ON Books.ISBN = Order_Items.ISBN
        WHERE Order_Items.OrderID = ?
        ORDER BY Books.Title ASC, Order_Items.ISBN ASC
    ");
    $itemsStmt->execute([(int) $orderId]);
    $itemRows = $itemsStmt->fetchAll();

    $totalCents = 0;
    $items = [];
    foreach ($itemRows as $row) {
        $qty = (int) $row['Quantity'];
        $unitCents = toCents($row['UnitPrice']);
        $lineCents = $qty * $unitCents;
        $totalCents += $lineCents;

        $coverUrl = null;
        if (function_exists('bookCoverUrl')) {
            $coverUrl = bookCoverUrl($row['CoverImage']);
        }

        $items[] = [
            'isbn' => $row['ISBN'],
            'title' => $row['Title'],
            'category' => $row['Category'],
            'coverUrl' => $coverUrl,
            'quantity' => $qty,
            'unitPrice' => fromCents($unitCents),
            'lineTotal' => fromCents($lineCents),
        ];
    }

    return [
        'orderId' => (int) $order['OrderID'],
        'customerId' => (int) $order['CustomerID'],
        'customerName' => $order['customerName'],
        'orderDate' => $order['orderDate'],
        'shippingAddress' => $order['ShippingAddress'],
        'totalAmount' => fromCents($totalCents),
        'items' => $items,
    ];
}
