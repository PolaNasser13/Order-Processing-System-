<?php
// Cart queries: SQL only. One function = one query.

// make a cart for this client, INSERT IGNORE does nothing when the cart already exists
function createCartIfMissing($userId)
{
    $sql = 'INSERT IGNORE INTO Carts (UserID)
            VALUES (?)';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
}

// find the cart id of this client
function findCartId($userId)
{
    $sql = 'SELECT Carts.CartID
            FROM Carts
            WHERE Carts.UserID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$userId]);
    return (int) $stmt->fetchColumn();
}

// every client always has a cart after this function
function getCartId($userId)
{
    createCartIfMissing($userId);
    return findCartId($userId);
}

// get all the books inside one cart, same order for everybody so two checkouts never lock each other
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

// get one book to check that it exists and how many copies are in stock
function getCartBook($isbn)
{
    $sql = 'SELECT Books.ISBN, Books.Title, Books.Price, Books.StockQuantity
            FROM Books
            WHERE Books.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$isbn]);
    return $stmt->fetch();
}

// how many copies of this book are in the cart (0 if it is not there)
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

// put a new book in the cart
function insertCartItem($cartId, $isbn, $quantity)
{
    $sql = 'INSERT INTO Cart_Items (CartID, ISBN, Quantity)
            VALUES (?, ?, ?)';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId, $isbn, $quantity]);
}

// change the quantity of a book that is already in the cart
function updateCartItemQuantity($cartId, $isbn, $quantity)
{
    $sql = 'UPDATE Cart_Items
            SET Quantity = ?
            WHERE Cart_Items.CartID = ?
              AND Cart_Items.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$quantity, $cartId, $isbn]);
}

// take one book out of the cart
function deleteCartItem($cartId, $isbn)
{
    $sql = 'DELETE FROM Cart_Items
            WHERE Cart_Items.CartID = ?
              AND Cart_Items.ISBN = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId, $isbn]);
}

// take every book out of the cart
function clearCart($cartId)
{
    $sql = 'DELETE FROM Cart_Items
            WHERE Cart_Items.CartID = ?';
    $stmt = db()->prepare($sql);
    $stmt->execute([$cartId]);
}

// Person 1 calls this from logout.php
function clearCartForUser($userId)
{
    clearCart(getCartId($userId));
}
