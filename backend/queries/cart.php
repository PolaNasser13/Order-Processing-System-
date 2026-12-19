<?php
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
        $driverCode = (int) ($e->errorInfo[1] ?? 0);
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
    $validUserId = toInt($userId);
    if ($validUserId === null || $validUserId < 1) {
        abort('Please sign in first', 401);
    }

    $role = getCartUserRole($validUserId);
    if ($role === false) {
        abort('Please sign in first', 401);
    }
    if ($role !== 'Client') {
        abort('Clients only', 403);
    }

    $cartId = findCartId($validUserId);
    if ($cartId > 0) {
        return $cartId;
    }

    createCartIfMissing($validUserId);
    $cartId = findCartId($validUserId);
    if ($cartId <= 0) {
        abort('Unable to create cart', 500);
    }

    return $cartId;
}

function lockCartRow($cartId)
{
    $stmt = db()->prepare('SELECT CartID FROM Carts WHERE CartID = ? FOR UPDATE');
    $stmt->execute([$cartId]);
    return $stmt->fetchColumn();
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

function getCartLinesByIsbn($cartId)
{
    $sql = 'SELECT Cart_Items.ISBN, Cart_Items.Quantity
            FROM Cart_Items
            WHERE Cart_Items.CartID = ?
            ORDER BY Cart_Items.ISBN ASC
            FOR UPDATE';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId]);
    return $stmt->fetchAll();
}

function getCartQuantityForUpdate($cartId, $isbn)
{
    $sql = 'SELECT Cart_Items.Quantity
            FROM Cart_Items
            WHERE Cart_Items.CartID = ?
              AND Cart_Items.ISBN = ?
            FOR UPDATE';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId, $isbn]);
    return (int) $stmt->fetchColumn();
}

function addCartItem($userId, $isbn, $quantity)
{
    $cartId = getCartId($userId);
    db()->beginTransaction();

    try {
        lockCartRow($cartId);

        $bookStmt = db()->prepare('SELECT ISBN, StockQuantity FROM Books WHERE ISBN = ? FOR UPDATE');
        $bookStmt->execute([$isbn]);
        $book = $bookStmt->fetch();
        if (!$book) {
            abort('Book not found', 404);
        }

        $inCart = getCartQuantityForUpdate($cartId, $isbn);
        $newQuantity = $inCart + $quantity;
        if ($newQuantity > (int) $book['StockQuantity']) {
            abort('Only ' . (int) $book['StockQuantity'] . ' in stock', 409);
        }
        if ($newQuantity > 100000) {
            abort('Quantity must be between 1 and 100000.', 400);
        }

        $stmt = db()->prepare('INSERT INTO Cart_Items (CartID, ISBN, Quantity)
                               VALUES (?, ?, ?)
                               ON DUPLICATE KEY UPDATE Quantity = Quantity + VALUES(Quantity)');
        $stmt->execute([$cartId, $isbn, $quantity]);

        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function updateCartItem($userId, $isbn, $quantity)
{
    $cartId = getCartId($userId);
    db()->beginTransaction();

    try {
        lockCartRow($cartId);

        $bookStmt = db()->prepare('SELECT ISBN, StockQuantity FROM Books WHERE ISBN = ? FOR UPDATE');
        $bookStmt->execute([$isbn]);
        $book = $bookStmt->fetch();
        if (!$book) {
            abort('Book not found', 404);
        }

        if (getCartQuantityForUpdate($cartId, $isbn) === 0) {
            abort('This book is not in your cart', 404);
        }

        if ($quantity > (int) $book['StockQuantity']) {
            abort('Only ' . (int) $book['StockQuantity'] . ' in stock', 409);
        }

        $stmt = db()->prepare('UPDATE Cart_Items
                               SET Quantity = ?
                               WHERE CartID = ?
                                 AND ISBN = ?');
        $stmt->execute([$quantity, $cartId, $isbn]);

        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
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
    $sql = 'DELETE Cart_Items
            FROM Cart_Items
            JOIN Carts ON Carts.CartID = Cart_Items.CartID
            WHERE Carts.UserID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
}
