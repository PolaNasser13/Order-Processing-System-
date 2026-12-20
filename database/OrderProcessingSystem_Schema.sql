CREATE DATABASE OrderProcessingSystem;
USE OrderProcessingSystem;

CREATE TABLE Users (
    UserID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(120) NOT NULL UNIQUE,
    Phone VARCHAR(25) NOT NULL,
    ShippingAddress VARCHAR(255) NULL,
    Role ENUM('Admin', 'Client') NOT NULL DEFAULT 'Client',
    ProfileImage VARCHAR(255) NULL,
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE System_Settings (
    SettingKey VARCHAR(100) PRIMARY KEY,
    SettingValue VARCHAR(255) NOT NULL
);

INSERT INTO System_Settings VALUES ('first_admin_created', '0');

CREATE TABLE Admin_Registration_Requests (
    RequestID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(120) NOT NULL UNIQUE,
    Phone VARCHAR(25) NOT NULL,
    Status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    ReviewedBy INT UNSIGNED NULL,
    ReviewedAt DATETIME NULL,
    DecisionNote VARCHAR(500) NULL,
    CreatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ReviewedBy) REFERENCES Users(UserID)
      ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE Publishers (
    PublisherID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    PublisherName VARCHAR(150) NOT NULL,
    Address VARCHAR(255) NOT NULL,
    Phone VARCHAR(25) NOT NULL
);

CREATE TABLE Authors (
    AuthorID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    AuthorName VARCHAR(150) NOT NULL
);

CREATE TABLE Books (
    ISBN VARCHAR(20) PRIMARY KEY,
    Title VARCHAR(200) NOT NULL,
    PublisherID INT UNSIGNED NOT NULL,
    PublicationYear SMALLINT UNSIGNED NULL,
    Price DECIMAL(10,2) NOT NULL CHECK (Price > 0),
    Category ENUM('Science', 'Art', 'Religion', 'History', 'Geography') NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0 CHECK (StockQuantity >= 0),
    Threshold INT UNSIGNED NOT NULL DEFAULT 5,
    CoverImage VARCHAR(255) NULL,
    FOREIGN KEY (PublisherID) REFERENCES Publishers(PublisherID)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX (Title),
    INDEX (Category)
);

CREATE TABLE Book_Authors (
    ISBN VARCHAR(20) NOT NULL,
    AuthorID INT UNSIGNED NOT NULL,
    PRIMARY KEY (ISBN, AuthorID),
    FOREIGN KEY (ISBN) REFERENCES Books(ISBN)
      ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (AuthorID) REFERENCES Authors(AuthorID)
      ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE Publisher_Orders (
    PublisherOrderID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ISBN VARCHAR(20) NOT NULL,
    Quantity INT UNSIGNED NOT NULL CHECK (Quantity > 0),
    OrderDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Status ENUM('Pending', 'Confirmed') NOT NULL DEFAULT 'Pending',
    ConfirmedAt DATETIME NULL,
    FOREIGN KEY (ISBN) REFERENCES Books(ISBN)
      ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE Carts (
    CartID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    UserID INT UNSIGNED NOT NULL UNIQUE,
    FOREIGN KEY (UserID) REFERENCES Users(UserID)
      ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE Cart_Items (
    CartID INT UNSIGNED NOT NULL,
    ISBN VARCHAR(20) NOT NULL,
    Quantity INT UNSIGNED NOT NULL CHECK (Quantity > 0),
    PRIMARY KEY (CartID, ISBN),
    FOREIGN KEY (CartID) REFERENCES Carts(CartID)
      ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (ISBN) REFERENCES Books(ISBN)
      ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE Customer_Orders (
    OrderID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    CustomerID INT UNSIGNED NOT NULL,
    OrderDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ShippingAddress VARCHAR(255) NOT NULL,
    FOREIGN KEY (CustomerID) REFERENCES Users(UserID)
      ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE Order_Items (
    OrderItemID INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    OrderID INT UNSIGNED NOT NULL,
    ISBN VARCHAR(20) NOT NULL,
    Quantity INT UNSIGNED NOT NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(10,2) NOT NULL CHECK (UnitPrice >= 0),
    UNIQUE (OrderID, ISBN),
    FOREIGN KEY (OrderID) REFERENCES Customer_Orders(OrderID)
      ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (ISBN) REFERENCES Books(ISBN)
      ON UPDATE CASCADE ON DELETE RESTRICT
);

DELIMITER $$

CREATE TRIGGER trg_books_no_negative_stock
BEFORE UPDATE ON Books
FOR EACH ROW
BEGIN
    IF NEW.StockQuantity < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Stock quantity cannot be negative';
    END IF;
END$$

CREATE TRIGGER trg_books_create_replenishment
AFTER UPDATE ON Books
FOR EACH ROW
BEGIN
    IF OLD.StockQuantity > OLD.Threshold
       AND NEW.StockQuantity < NEW.Threshold
       AND NOT EXISTS (
           SELECT 1
           FROM Publisher_Orders
           WHERE ISBN = NEW.ISBN
             AND Status = 'Pending'
       ) THEN
        INSERT INTO Publisher_Orders (ISBN, Quantity) VALUES (NEW.ISBN, 10);
    END IF;
END$$

CREATE TRIGGER trg_order_items_create_replenishment
AFTER INSERT ON Order_Items
FOR EACH ROW
BEGIN
    DECLARE v_stock INT;
    DECLARE v_threshold INT UNSIGNED;

    SELECT StockQuantity, Threshold
    INTO v_stock, v_threshold
    FROM Books
    WHERE ISBN = NEW.ISBN;

    IF v_stock <= v_threshold
       AND NOT EXISTS (
           SELECT 1
           FROM Publisher_Orders
           WHERE ISBN = NEW.ISBN
             AND Status = 'Pending'
       ) THEN
        INSERT INTO Publisher_Orders (ISBN, Quantity) VALUES (NEW.ISBN, 10);
    END IF;
END$$

CREATE TRIGGER trg_publisher_order_confirmed
AFTER UPDATE ON Publisher_Orders
FOR EACH ROW
BEGIN
    IF OLD.Status = 'Pending' AND NEW.Status = 'Confirmed' THEN
        UPDATE Books SET StockQuantity = StockQuantity + NEW.Quantity WHERE ISBN = NEW.ISBN;
    END IF;
END$$

CREATE TRIGGER trg_admin_req_reviewer_is_admin_ins
BEFORE INSERT ON Admin_Registration_Requests
FOR EACH ROW
BEGIN
    IF NEW.ReviewedBy IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM Users WHERE UserID = NEW.ReviewedBy AND Role = 'Admin') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reviewer must be an Admin';
    END IF;
END$$

CREATE TRIGGER trg_admin_req_reviewer_is_admin_upd
BEFORE UPDATE ON Admin_Registration_Requests
FOR EACH ROW
BEGIN
    IF NEW.ReviewedBy IS NOT NULL
       AND NOT (OLD.ReviewedBy <=> NEW.ReviewedBy)
       AND NOT EXISTS (SELECT 1 FROM Users WHERE UserID = NEW.ReviewedBy AND Role = 'Admin') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reviewer must be an Admin';
    END IF;
END$$

DELIMITER ;
