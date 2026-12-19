START TRANSACTION;

INSERT INTO Publishers (PublisherID, PublisherName, Address, Phone)
VALUES (9901, 'Trigger Test Pub', '10 Test Street, Alex', '01099990001');

INSERT INTO Books (ISBN, Title, PublisherID, PublicationYear, Price, Category, StockQuantity, Threshold, CoverImage)
VALUES ('9990000000001', 'Trigger Test Book', 9901, 2025, 100.00, 'Science', 10, 5, NULL);

INSERT INTO Users (UserID, Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
VALUES
    (9901, 'trg_admin', '$2y$10$1JCBxCfjnFSSViMe1zudsOqmLbLiBR3sY0dVhULZ6IvPlU4FDIHHG', 'Test', 'Admin', 'trg.admin@alexbook.local', '01099990002', NULL, 'Admin', NULL),
    (9902, 'trg_client', '$2y$10$1JCBxCfjnFSSViMe1zudsOqmLbLiBR3sY0dVhULZ6IvPlU4FDIHHG', 'Test', 'Client', 'trg.client@alexbook.local', '01099990003', '12 Test Street, Alex', 'Client', NULL);

SET @before_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
UPDATE Books SET StockQuantity = 5 WHERE ISBN = '9990000000001';
SET @after_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
SELECT 'above_to_equal_creates_none' AS test_case, 10 AS before_stock, 5 AS after_stock, @before_orders AS before_orders, @after_orders AS after_orders, IF(@after_orders = @before_orders, 'PASS', 'FAIL') AS result;

UPDATE Books SET StockQuantity = 10 WHERE ISBN = '9990000000001';
SET @before_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
UPDATE Books SET StockQuantity = 4 WHERE ISBN = '9990000000001';
SET @after_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
SET @new_qty = (SELECT Quantity FROM Publisher_Orders WHERE ISBN = '9990000000001' ORDER BY PublisherOrderID DESC LIMIT 1);
SELECT 'above_to_below_creates_one_qty_10' AS test_case, 10 AS before_stock, 4 AS after_stock, @before_orders AS before_orders, @after_orders AS after_orders, @new_qty AS order_qty, IF(@after_orders = @before_orders + 1 AND @new_qty = 10, 'PASS', 'FAIL') AS result;

SET @before_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
UPDATE Books SET StockQuantity = 2 WHERE ISBN = '9990000000001';
SET @after_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
SELECT 'below_to_below_creates_none' AS test_case, 4 AS before_stock, 2 AS after_stock, @before_orders AS before_orders, @after_orders AS after_orders, IF(@after_orders = @before_orders, 'PASS', 'FAIL') AS result;

UPDATE Books SET StockQuantity = 5 WHERE ISBN = '9990000000001';
SET @before_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
UPDATE Books SET StockQuantity = 3 WHERE ISBN = '9990000000001';
SET @after_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
SELECT 'equal_to_below_creates_none_known_gap' AS test_case, 5 AS before_stock, 3 AS after_stock, @before_orders AS before_orders, @after_orders AS after_orders, IF(@after_orders = @before_orders, 'PASS', 'FAIL') AS result;

UPDATE Books SET StockQuantity = 10 WHERE ISBN = '9990000000001';
SET @before_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
UPDATE Books SET Price = 125.00 WHERE ISBN = '9990000000001';
SET @after_orders = (SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9990000000001');
SELECT 'unrelated_price_update_creates_none' AS test_case, 10 AS before_stock, 10 AS after_stock, @before_orders AS before_orders, @after_orders AS after_orders, IF(@after_orders = @before_orders, 'PASS', 'FAIL') AS result;

SET @po_id = (SELECT PublisherOrderID FROM Publisher_Orders WHERE ISBN = '9990000000001' ORDER BY PublisherOrderID DESC LIMIT 1);
SET @before_stock = (SELECT StockQuantity FROM Books WHERE ISBN = '9990000000001');
UPDATE Publisher_Orders SET Status = 'Confirmed', ConfirmedAt = NOW() WHERE PublisherOrderID = @po_id;
SET @after_first = (SELECT StockQuantity FROM Books WHERE ISBN = '9990000000001');
UPDATE Publisher_Orders SET Status = 'Confirmed', ConfirmedAt = NOW() WHERE PublisherOrderID = @po_id;
SET @after_second = (SELECT StockQuantity FROM Books WHERE ISBN = '9990000000001');
SELECT 'confirm_adds_stock_once' AS test_case, @before_stock AS before_stock, @after_first AS after_first_confirm, @after_second AS after_second_confirm, IF(@after_first = @before_stock + 10 AND @after_second = @after_first, 'PASS', 'FAIL') AS result;

INSERT INTO Admin_Registration_Requests (RequestID, Username, PasswordHash, FirstName, LastName, Email, Phone, Status, ReviewedBy)
VALUES
    (9901, 'trg_req_null', '$2y$10$1JCBxCfjnFSSViMe1zudsOqmLbLiBR3sY0dVhULZ6IvPlU4FDIHHG', 'Req', 'Null', 'trg.req1@alexbook.local', '01099990004', 'Pending', NULL),
    (9902, 'trg_req_adm', '$2y$10$1JCBxCfjnFSSViMe1zudsOqmLbLiBR3sY0dVhULZ6IvPlU4FDIHHG', 'Req', 'Adm', 'trg.req2@alexbook.local', '01099990005', 'Approved', 9901);

SET @req_count = (SELECT COUNT(*) FROM Admin_Registration_Requests WHERE RequestID IN (9901, 9902));
SELECT 'reviewer_accepts_null_and_admin_on_insert' AS test_case, 0 AS before_rows, @req_count AS after_rows, IF(@req_count = 2, 'PASS', 'FAIL') AS result;

UPDATE Admin_Registration_Requests SET ReviewedBy = 9901 WHERE RequestID = 9901;
SET @rev_after = (SELECT ReviewedBy FROM Admin_Registration_Requests WHERE RequestID = 9901);
SELECT 'reviewer_accepts_admin_on_update' AS test_case, NULL AS before_rev, @rev_after AS after_rev, IF(@rev_after = 9901, 'PASS', 'FAIL') AS result;

SELECT 'expect_error_negative_stock' AS test_case, 20 AS before_stock;
UPDATE Books SET StockQuantity = -1 WHERE ISBN = '9990000000001';
SELECT 'negative_stock_still_20' AS test_case, StockQuantity AS after_stock, IF(StockQuantity = 20, 'PASS', 'FAIL') AS result FROM Books WHERE ISBN = '9990000000001';

SELECT 'expect_error_reviewer_client_on_insert' AS test_case, 0 AS before_rows;
INSERT INTO Admin_Registration_Requests (RequestID, Username, PasswordHash, FirstName, LastName, Email, Phone, Status, ReviewedBy)
VALUES (9903, 'trg_req_bad', '$2y$10$1JCBxCfjnFSSViMe1zudsOqmLbLiBR3sY0dVhULZ6IvPlU4FDIHHG', 'Req', 'Bad', 'trg.req3@alexbook.local', '01099990006', 'Approved', 9902);
SELECT 'reviewer_client_insert_blocked' AS test_case, COUNT(*) AS after_rows, IF(COUNT(*) = 0, 'PASS', 'FAIL') AS result FROM Admin_Registration_Requests WHERE RequestID = 9903;

SELECT 'expect_error_reviewer_client_on_update' AS test_case, 9901 AS before_rev;
UPDATE Admin_Registration_Requests SET ReviewedBy = 9902 WHERE RequestID = 9901;
SELECT 'reviewer_client_update_blocked' AS test_case, ReviewedBy AS after_rev, IF(ReviewedBy = 9901, 'PASS', 'FAIL') AS result FROM Admin_Registration_Requests WHERE RequestID = 9901;

ROLLBACK;
