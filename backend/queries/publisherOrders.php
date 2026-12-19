<?php
function getPublisherOrders($status)
{
    $sql = 'SELECT PublisherOrderID AS publisherOrderId, ISBN AS isbn, Quantity AS quantity,
                   OrderDate AS orderDate, Status AS status, ConfirmedAt AS confirmedAt
            FROM Publisher_Orders';
    $values = [];

    if ($status === 'Pending' || $status === 'Confirmed') {
        $sql .= ' WHERE Status = ?';
        $values[] = $status;
    }

    $query = db()->prepare($sql . ' ORDER BY PublisherOrderID DESC');
    $query->execute($values);

    return array_map('showPublisherOrder', $query->fetchAll());
}

function getPublisherOrder($publisherOrderId)
{
    $query = db()->prepare('SELECT PublisherOrderID AS publisherOrderId, ISBN AS isbn, Quantity AS quantity,
                                   OrderDate AS orderDate, Status AS status, ConfirmedAt AS confirmedAt
                            FROM Publisher_Orders
                            WHERE PublisherOrderID = ?');
    $query->execute([$publisherOrderId]);
    $order = $query->fetch();

    return $order ? showPublisherOrder($order) : null;
}

function confirmPublisherOrder($publisherOrderId)
{
    $query = db()->prepare("UPDATE Publisher_Orders SET Status = 'Confirmed', ConfirmedAt = CURRENT_TIMESTAMP
                            WHERE PublisherOrderID = ? AND Status = 'Pending'");
    $query->execute([$publisherOrderId]);

    if ($query->rowCount() === 0) {
        if (!getPublisherOrder($publisherOrderId)) {
            abort('Order not found.', 404);
        }
        abort('Order is already confirmed.', 409);
    }

    return getPublisherOrder($publisherOrderId);
}

function showPublisherOrder($order)
{
    $order['publisherOrderId'] = (int) $order['publisherOrderId'];
    $order['quantity'] = (int) $order['quantity'];

    return $order;
}
