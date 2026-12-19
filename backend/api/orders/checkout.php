<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';
require __DIR__ . '/../../queries/orders.php';

function cardNumberIsValid($cardNumber)
{
    $cardNumber = str_replace([' ', '-'], '', $cardNumber);

    if (!ctype_digit($cardNumber) || strlen($cardNumber) < 13 || strlen($cardNumber) > 19) {
        return false;
    }

    $sum = 0;
    $double = false;

    for ($i = strlen($cardNumber) - 1; $i >= 0; $i--) {
        $digit = (int) $cardNumber[$i];

        if ($double) {
            $digit = $digit * 2;
            if ($digit > 9) {
                $digit = $digit - 9;
            }
        }

        $sum = $sum + $digit;
        $double = !$double;
    }

    return $sum % 10 == 0;
}

function expiryIsValid($expiry)
{
    if (!preg_match('/^(0[1-9]|1[0-2])\/([0-9]{2})$/', $expiry, $parts)) {
        return false;
    }

    $month = (int) $parts[1];
    $year = 2000 + (int) $parts[2];

    $thisMonth = (int) date('n');
    $thisYear = (int) date('Y');

    return $year > $thisYear || ($year == $thisYear && $month >= $thisMonth);
}

requireMethod('POST');
$userId = requireClient();

$validUserId = parseCartInt($userId, 1, 4294967295);
if ($validUserId === null) {
    fail('Please sign in first', 401);
}
$userRole = getCartUserRole($validUserId);
if ($userRole === false) {
    fail('Please sign in first', 401);
}
if ($userRole !== 'Client') {
    fail('Clients only', 403);
}
$userId = $validUserId;

$input = jsonInput();

$cardNumber = trim((string) ($input['cardNumber'] ?? ''));
$expiry = trim((string) ($input['expiry'] ?? ''));

if (!cardNumberIsValid($cardNumber)) {
    fail('Invalid card number');
}
if (!expiryIsValid($expiry)) {
    fail('Invalid or expired card');
}

$pdo = db();
$cartId = getCartId($userId);

$pdo->beginTransaction();

try {
    $rawAddress = getClientShippingAddress($userId);
    $address = is_string($rawAddress) ? trim($rawAddress) : '';
    if ($address === '') {
        throw new Exception('Please add a shipping address to your profile first', 400);
    }

    $cartItems = getCartItems($cartId);
    if (count($cartItems) == 0) {
        throw new Exception('Your cart is empty', 400);
    }

    $books = [];
    foreach ($cartItems as $item) {
        $book = lockBookRow($item['ISBN']);

        if ((int) $item['Quantity'] > (int) $book['StockQuantity']) {
            throw new Exception('Not enough stock for "' . $book['Title'] . '"', 409);
        }

        $books[$item['ISBN']] = $book;
    }

    $orderId = insertCustomerOrder($userId, $address);
    $totalAmount = 0;

    foreach ($cartItems as $item) {
        $price = $books[$item['ISBN']]['Price'];

        insertOrderItem($orderId, $item['ISBN'], $item['Quantity'], $price);
        reduceBookStock($item['ISBN'], $item['Quantity']);

        $totalAmount = $totalAmount + (float) $price * (int) $item['Quantity'];
    }

    clearCart($cartId);
    $orderDate = getOrderDate($orderId);

    $pdo->commit();
} catch (PDOException $e) {
    $pdo->rollBack();
    error_log($e->getMessage());
    fail('Checkout failed, please try again', 500);
} catch (Exception $e) {
    $pdo->rollBack();

    $status = $e->getCode();
    if ($status != 400 && $status != 409) {
        error_log($e->getMessage());
        fail('Checkout failed, please try again', 500);
    }
    fail($e->getMessage(), $status);
}

ok([
    'orderId' => $orderId,
    'customerId' => (int) $userId,
    'orderDate' => $orderDate,
    'totalAmount' => round($totalAmount, 2),
]);
