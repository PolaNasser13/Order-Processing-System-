<?php
function parseCartInt($value, $min, $max)
{
    if (is_int($value)) {
        return ($value >= $min && $value <= $max) ? $value : null;
    }

    if (is_string($value) && preg_match('/\A[1-9][0-9]*\z/', $value)) {
        $maxStr = (string) $max;
        if (strlen($value) > strlen($maxStr)) {
            return null;
        }
        $intValue = (int) $value;
        if ((string) $intValue !== $value) {
            return null;
        }
        return ($intValue >= $min && $intValue <= $max) ? $intValue : null;
    }

    return null;
}

function getCartUserRole($userId)
{
    $sql = 'SELECT Users.Role
            FROM Users
            WHERE Users.UserID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
    return $stmt->fetchColumn();
}

function createCartIfMissing($userId)
{
    $sql = 'INSERT INTO Carts (UserID)
            VALUES (?)';
    $stmt = db()->prepare($sql);

    try {
        $stmt->execute([$userId]);
    } catch (PDOException $e) {
        $driverCode = $e->errorInfo[1] ?? null;
        if ($e->getCode() === '23000' && $driverCode === 1062) {
            return;
        }
        throw $e;
    }
}

function findCartId($userId)
{
    $sql = 'SELECT Carts.CartID
            FROM Carts
            WHERE Carts.UserID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
    return (int) $stmt->fetchColumn();
}

function getCartId($userId)
{
    $validUserId = parseCartInt($userId, 1, 4294967295);
    if ($validUserId === null) {
        throw new RuntimeException('Invalid session user', 401);
    }

    $role = getCartUserRole($validUserId);
    if ($role === false) {
        throw new RuntimeException('User not found', 401);
    }
    if ($role !== 'Client') {
        throw new RuntimeException('Clients only', 403);
    }

    $cartId = findCartId($validUserId);
    if ($cartId > 0) {
        return $cartId;
    }

    createCartIfMissing($validUserId);
    $cartId = findCartId($validUserId);
    if ($cartId <= 0) {
        throw new RuntimeException('Unable to create cart', 500);
    }

    return $cartId;
}

function getCartItems($cartId)
{
    $sql = 'SELECT Books.ISBN, Books.Title, Books.Category, Books.Price, Books.StockQuantity,
                   Books.CoverImage, Cart_Items.Quantity
            FROM Cart_Items
            JOIN Books ON Cart_Items.ISBN = Books.ISBN
            WHERE Cart_Items.CartID = ?
            ORDER BY Books.Title, Books.ISBN';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId]);
    return $stmt->fetchAll();
}

function getCartBook($isbn)
{
    $sql = 'SELECT Books.ISBN, Books.Title, Books.Price, Books.StockQuantity
            FROM Books
            WHERE Books.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$isbn]);
    return $stmt->fetch();
}

function getCartQuantity($cartId, $isbn)
{
    $sql = 'SELECT Cart_Items.Quantity
            FROM Cart_Items
            WHERE Cart_Items.CartID = ?
              AND Cart_Items.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId, $isbn]);
    return (int) $stmt->fetchColumn();
}

function insertCartItem($cartId, $isbn, $quantity)
{
    $sql = 'INSERT INTO Cart_Items (CartID, ISBN, Quantity)
            VALUES (?, ?, ?)';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId, $isbn, $quantity]);
}

function updateCartItemQuantity($cartId, $isbn, $quantity)
{
    $sql = 'UPDATE Cart_Items
            SET Quantity = ?
            WHERE Cart_Items.CartID = ?
              AND Cart_Items.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$quantity, $cartId, $isbn]);
}

function deleteCartItem($cartId, $isbn)
{
    $sql = 'DELETE FROM Cart_Items
            WHERE Cart_Items.CartID = ?
              AND Cart_Items.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId, $isbn]);
}

function clearCart($cartId)
{
    $sql = 'DELETE FROM Cart_Items
            WHERE Cart_Items.CartID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId]);
}

function clearCartForUser($userId)
{
    clearCart(getCartId($userId));
}
