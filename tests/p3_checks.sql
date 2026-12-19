-- SQL verification checks for Person 3 (Cart, Checkout, My Orders)

-- B16: expected a row for UserID 3 (and UserID 2)
SELECT Carts.CartID, Carts.UserID
FROM Carts
ORDER BY Carts.UserID;

-- D3: expected 9780000000001 = 19, 9780000000002 = 4
SELECT Books.ISBN, Books.StockQuantity
FROM Books
ORDER BY Books.ISBN;

-- D4: expected exactly 1 row (9780000000002, Quantity 10, Status Pending)
SELECT Publisher_Orders.PublisherOrderID, Publisher_Orders.ISBN,
       Publisher_Orders.Quantity, Publisher_Orders.Status
FROM Publisher_Orders
ORDER BY Publisher_Orders.PublisherOrderID;

-- D5: expected 2 rows (9780000000001 qty 1 price 250.00, 9780000000002 qty 4 price 180.00)
SELECT Order_Items.OrderID, Order_Items.ISBN, Order_Items.Quantity, Order_Items.UnitPrice
FROM Order_Items
WHERE Order_Items.OrderID = 4
ORDER BY Order_Items.ISBN;

-- D6: expected 12 Nile St, Cairo
SELECT Customer_Orders.ShippingAddress
FROM Customer_Orders
WHERE Customer_Orders.OrderID = 4;

-- D12: expected 9780000000002 = 3 and Publisher_Orders still has only 1 row
SELECT Books.ISBN, Books.StockQuantity
FROM Books
WHERE Books.ISBN = '9780000000002';

-- E1: expected Customer_Orders count = 3
SELECT COUNT(Customer_Orders.OrderID)
FROM Customer_Orders;

-- E1: expected 9780000000005 stock still 6
SELECT Books.ISBN, Books.StockQuantity
FROM Books
WHERE Books.ISBN = '9780000000005';

-- E1: expected Cart_Items still has 9780000000005 and 9780000000006
SELECT Cart_Items.CartID, Cart_Items.ISBN, Cart_Items.Quantity
FROM Cart_Items
ORDER BY Cart_Items.CartID, Cart_Items.ISBN;

-- E2: expected Customer_Orders count = 3 after rollback
SELECT COUNT(Customer_Orders.OrderID)
FROM Customer_Orders;

-- E2: expected 9780000000001 stock still 20 after rollback
SELECT Books.ISBN, Books.StockQuantity
FROM Books
WHERE Books.ISBN = '9780000000001';

-- E2: expected Cart_Items still has 9780000000001 qty 3 after rollback
SELECT Cart_Items.CartID, Cart_Items.ISBN, Cart_Items.Quantity
FROM Cart_Items
ORDER BY Cart_Items.CartID, Cart_Items.ISBN;

-- F4: expected 9780000000006 stock = 0 (never negative)
SELECT Books.ISBN, Books.StockQuantity
FROM Books
WHERE Books.ISBN = '9780000000006';

-- F4: expected client 3 has no new order (only orders 2 and 3)
SELECT Customer_Orders.OrderID, Customer_Orders.CustomerID
FROM Customer_Orders
ORDER BY Customer_Orders.CustomerID, Customer_Orders.OrderID;

-- F4: expected client 3 cart still has 9780000000006 qty 1
SELECT Carts.UserID, Cart_Items.ISBN, Cart_Items.Quantity
FROM Cart_Items
JOIN Carts ON Cart_Items.CartID = Carts.CartID
WHERE Carts.UserID = 3;
