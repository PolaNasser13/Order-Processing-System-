SELECT Carts.CartID, Carts.UserID
FROM Carts
ORDER BY Carts.UserID;

SELECT Books.ISBN, Books.StockQuantity, Books.Threshold, Books.CoverImage
FROM Books
ORDER BY Books.ISBN;

SELECT Publisher_Orders.PublisherOrderID, Publisher_Orders.ISBN,
       Publisher_Orders.Quantity, Publisher_Orders.Status
FROM Publisher_Orders
ORDER BY Publisher_Orders.PublisherOrderID;

SELECT Customer_Orders.OrderID, Customer_Orders.CustomerID,
       Customer_Orders.OrderDate, Customer_Orders.ShippingAddress
FROM Customer_Orders
ORDER BY Customer_Orders.CustomerID, Customer_Orders.OrderID;

SELECT Order_Items.OrderID, Order_Items.ISBN, Order_Items.Quantity, Order_Items.UnitPrice
FROM Order_Items
ORDER BY Order_Items.OrderID, Order_Items.ISBN;

SELECT COUNT(*) AS negative_stock_books
FROM Books
WHERE Books.StockQuantity < 0;

SELECT Carts.UserID, Cart_Items.ISBN, Cart_Items.Quantity
FROM Cart_Items
JOIN Carts ON Cart_Items.CartID = Carts.CartID
ORDER BY Carts.UserID, Cart_Items.ISBN;
