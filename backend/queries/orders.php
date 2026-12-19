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

function placeOrder($userId)
{
    $cartId = getCartId($userId);

    for ($attempt = 0; $attempt < 2; $attempt++) {
        db()->beginTransaction();

        try {
            $rawAddress = getClientShippingAddress($userId);
            $address = is_string($rawAddress) ? trim($rawAddress) : '';
            if ($address === '') {
                abort('Please add a shipping address to your profile first', 400);
            }

            lockCartRow($cartId);
            $cartItems = getCartLinesByIsbn($cartId);
            if (count($cartItems) === 0) {
                abort('Your cart is empty', 400);
            }

            $books = [];
            foreach ($cartItems as $item) {
                $book = lockBookRow($item['ISBN']);
                if (!$book) {
                    abort('Book not found', 404);
                }
                if ((int) $item['Quantity'] > (int) $book['StockQuantity']) {
                    abort('Not enough stock for "' . $book['Title'] . '"', 409);
                }
                $books[$item['ISBN']] = $book;
            }

            $orderId = insertCustomerOrder($userId, $address);
            $totalCents = 0;

            foreach ($cartItems as $item) {
                $price = $books[$item['ISBN']]['Price'];
                $qty = (int) $item['Quantity'];
                insertOrderItem($orderId, $item['ISBN'], $qty, $price);
                reduceBookStock($item['ISBN'], $qty);
                $totalCents += toCents($price) * $qty;
            }

            clearCart($cartId);
            $orderDate = getOrderDate($orderId);

            db()->commit();

            return [
                'orderId' => $orderId,
                'customerId' => (int) $userId,
                'orderDate' => $orderDate,
                'totalAmount' => fromCents($totalCents),
            ];
        } catch (PDOException $e) {
            if (db()->inTransaction()) {
                db()->rollBack();
            }
            if ((int) ($e->errorInfo[1] ?? 0) === 1213 && $attempt === 0) {
                continue;
            }
            throw $e;
        } catch (Throwable $e) {
            if (db()->inTransaction()) {
                db()->rollBack();
            }
            throw $e;
        }
    }

    abort('Please try again', 409);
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

function getItemsForOrders($orderIds)
{
    if (count($orderIds) === 0) {
        return [];
    }

    $marks = implode(',', array_fill(0, count($orderIds), '?'));
    $sql = 'SELECT Order_Items.OrderID, Order_Items.ISBN, Books.Title, Books.Category,
                   Books.CoverImage, Order_Items.Quantity, Order_Items.UnitPrice
            FROM Order_Items
            JOIN Books ON Order_Items.ISBN = Books.ISBN
            WHERE Order_Items.OrderID IN (' . $marks . ')
            ORDER BY Books.Title, Books.ISBN';
    $stmt = db()->prepare($sql);
    $stmt->execute(array_values($orderIds));

    $grouped = [];
    foreach ($stmt->fetchAll() as $row) {
        $grouped[(int) $row['OrderID']][] = $row;
    }

    return $grouped;
}
