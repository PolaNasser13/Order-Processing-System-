<?php
function getPublisherOrders($status)
{
    $sql = "
        SELECT PublisherOrderID, ISBN, Quantity, OrderDate, Status, ConfirmedAt
        FROM Publisher_Orders
    ";
    $values = [];

    if ($status === 'Pending' || $status === 'Confirmed') {
        $sql .= " WHERE Status = ?";
        $values[] = $status;
    }

    $sql .= " ORDER BY PublisherOrderID DESC";

    $stmt = db()->prepare($sql);
    $stmt->execute($values);
    $rows = $stmt->fetchAll();

    $orders = [];
    foreach ($rows as $row) {
        $orders[] = showPublisherOrder($row);
    }

    return $orders;
}

function getPublisherOrder($publisherOrderId)
{
    $stmt = db()->prepare("
        SELECT PublisherOrderID, ISBN, Quantity, OrderDate, Status, ConfirmedAt
        FROM Publisher_Orders
        WHERE PublisherOrderID = ?
    ");
    $stmt->execute([$publisherOrderId]);
    $row = $stmt->fetch();

    if (!$row) {
        return null;
    }

    return showPublisherOrder($row);
}

function confirmPublisherOrder($publisherOrderId)
{
    $stmt = db()->prepare("
        UPDATE Publisher_Orders
        SET Status = 'Confirmed', ConfirmedAt = CURRENT_TIMESTAMP
        WHERE PublisherOrderID = ? AND Status = 'Pending'
    ");
    $stmt->execute([$publisherOrderId]);

    if ($stmt->rowCount() === 0) {
        if (!getPublisherOrder($publisherOrderId)) {
            abort('Order not found.', 404);
        }
        abort('Order is already confirmed.', 409);
    }

    return getPublisherOrder($publisherOrderId);
}

function showPublisherOrder($order)
{
    return [
        'publisherOrderId' => (int) $order['PublisherOrderID'],
        'isbn' => $order['ISBN'],
        'quantity' => (int) $order['Quantity'],
        'orderDate' => $order['OrderDate'],
        'status' => $order['Status'],
        'confirmedAt' => $order['ConfirmedAt'],
    ];
}
