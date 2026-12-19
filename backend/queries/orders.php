<?php
function getClientShippingAddress($userId)
{
    $sql = 'SELECT Users.ShippingAddress
            FROM Users
            WHERE Users.UserID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
    return $stmt->fetchColumn();
}

function lockBookRow($isbn)
{
    $sql = 'SELECT Books.ISBN, Books.Title, Books.Price, Books.StockQuantity
            FROM Books
            WHERE Books.ISBN = ?
            FOR UPDATE';
    $stmt = db()->prepare($sql);
    $stmt->execute([$isbn]);
    return $stmt->fetch();
}

function insertCustomerOrder($userId, $address)
{
    $sql = 'INSERT INTO Customer_Orders (CustomerID, ShippingAddress)
            VALUES (?, ?)';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId, $address]);
    return (int) db()->lastInsertId();
}

function insertOrderItem($orderId, $isbn, $quantity, $unitPrice)
{
    $sql = 'INSERT INTO Order_Items (OrderID, ISBN, Quantity, UnitPrice)
            VALUES (?, ?, ?, ?)';
    $stmt = db()->prepare($sql);
    $stmt->execute([$orderId, $isbn, $quantity, $unitPrice]);
}

function reduceBookStock($isbn, $quantity)
{
    $sql = 'UPDATE Books
            SET StockQuantity = StockQuantity - ?
            WHERE Books.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$quantity, $isbn]);
}

function getOrderDate($orderId)
{
    $sql = 'SELECT Customer_Orders.OrderDate
            FROM Customer_Orders
            WHERE Customer_Orders.OrderID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$orderId]);
    return $stmt->fetchColumn();
}

function getClientOrders($userId)
{
    $sql = 'SELECT Customer_Orders.OrderID, Customer_Orders.OrderDate, Customer_Orders.ShippingAddress
            FROM Customer_Orders
            WHERE Customer_Orders.CustomerID = ?
            ORDER BY Customer_Orders.OrderDate DESC, Customer_Orders.OrderID DESC';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
    return $stmt->fetchAll();
}

function getClientOrder($orderId, $userId)
{
    $sql = 'SELECT Customer_Orders.OrderID, Customer_Orders.OrderDate, Customer_Orders.ShippingAddress
            FROM Customer_Orders
            WHERE Customer_Orders.OrderID = ?
              AND Customer_Orders.CustomerID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$orderId, $userId]);
    return $stmt->fetch();
}

function getClientOrderItems($orderId)
{
    $sql = 'SELECT Order_Items.ISBN, Books.Title, Books.Category, Books.CoverImage,
                   Order_Items.Quantity, Order_Items.UnitPrice
            FROM Order_Items
            JOIN Books ON Order_Items.ISBN = Books.ISBN
            WHERE Order_Items.OrderID = ?
            ORDER BY Books.Title, Books.ISBN';
    $stmt = db()->prepare($sql);
    $stmt->execute([$orderId]);
    return $stmt->fetchAll();
}
