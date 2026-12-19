<?php
function createCartIfMissing($userId)
{
    $sql = 'INSERT IGNORE INTO Carts (UserID)
            VALUES (?)';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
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
    createCartIfMissing($userId);
    return findCartId($userId);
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
