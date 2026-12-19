<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';
require __DIR__ . '/../../queries/orders.php';

// Luhn check: from the right, double every second digit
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

// expiry looks like 12/28, the card is valid until the end of that month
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
$input = jsonInput();

$cardNumber = trim((string) ($input['cardNumber'] ?? ''));
$expiry = trim((string) ($input['expiry'] ?? ''));

// the card is only checked here, it is never saved or logged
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
    $address = getClientShippingAddress($userId);
    if (!$address) {
        throw new Exception('Please add a shipping address to your profile first', 400);
    }

    $cartItems = getCartItems($cartId);
    if (count($cartItems) == 0) {
        throw new Exception('Your cart is empty', 400);
    }

    // lock every book and check the stock before we change anything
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
        // UnitPrice is the price at the time of purchase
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

    // only our own messages (400 and 409) are shown to the user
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
