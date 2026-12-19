# Order Processing System — Complete Project Documentation

This document merges the **Project Requirements**, **Team Work Plan**, **Unified Database Schema & ERD**, and the **Executable SQL Schema** in logical order.

---

# Part 1: Core Project Specification (`DB - Project Fall2026.pdf`)

**Alexandria University**  
**Faculty of Engineering — Specialized Scientific Programs**  
**Computer and Communications Program**  
**Course:** Database Systems | **Term:** Fall 2026  
**Instructor:** Prof. Dr. Yousry Taha  

## Overview

This project requires the analysis, design, and implementation of a simplified online bookstore system that supports two types of users: **Administrators** and **Customers**. The system manages books, publishers, stock levels, orders, sales transactions, shopping carts, and user accounts.

## I. Core System Requirements (Database Relations)

The system shall store and manage the following information:
* For each book in the store, the system keeps the book's **ISBN number**, **title**, **author(s)** (a book may have one or more authors), **publisher**, **publication year**, **selling price**, and **category**.
* The book's category can be one of the following: `"Science"`, `"Art"`, `"Religion"`, `"History"`, and `"Geography"`.
* The system must keep track of the **names of publishers**, their **addresses**, and **telephone numbers**.
* Information about **book orders (From Publishers)** is also maintained.

## II. System Operations

Assume that the user of the system (Both Admins and Customers) can do the following operations. They share some general functionalities; however, admin users have special privileges.

### 1. Add New Books (Admin Only)
a) To add a new book, the admin enters the properties of the new book along with a **threshold** (the minimum quantity in stock to be maintained for that book).  
b) New book records must be added with full integrity validation.

### 2. Modify Existing Books (Admin Only)
a) For updating an existing book, the admin first searches for the book then performs the required update.  
b) For a given book, the admin can update the quantity in stock when a copy or more of the book is sold.  
c) The admin cannot update the quantity of a book if this update will cause the quantity of a book in stock to be negative *(hint: trigger before update)*.

### 3. Place Orders on Books
a) The admin can place orders with constant quantity from publishers when the quantity of a book drops from above a given threshold (the minimum quantity in stock) to below the given threshold *(hint: trigger after update on the books table)*.  
b) The order quantity is constant (predefined or fixed in the trigger logic).

### 4. Confirm Orders (Admin Only)
a) The admin can confirm an order when receiving the ordered quantity from the book's publisher.  
b) Upon confirmation, the quantity ordered is automatically added to the book's stock *(hint: Order status changes to Confirmed)*.

### 5. Search for Books
a) The user of the system (Admin or Customer) can search for a book by **ISBN** and **title**.  
b) The user can search for books of a specific **Category**, **author**, or **publisher**.  
c) Search should return book details and availability.

### 6. System Reports (Admin Only)
The admin can generate the following reports:
a) **The total sales for books in a specific time period:** The admin inputs a start date and an end date; the system summarizes all sales that occurred within that time period, displaying the total number of books sold and the total price.  
b) **Top 5 Customers (For the Last 3 Months):** Customers ranked by total purchase amount in descending order.  
c) **Top 3 Selling Books in specific Category:** Books ranked in descending order by the total number of copies sold in a specific category.  
d) **Total Number of Times a Specific Book Has Been Ordered:** Shows how many times the admin placed orders (replenishment orders) for a particular book.  
e) **Pending (Unconfirmed) Publisher Orders:** Displays all replenishment orders placed with publishers that have not yet been confirmed, showing the order ID, book ISBN, ordered quantity, and order date.

## III. Customer Account & Online Shopping Features

Only previously registered users can log in to the system. New customers can sign up for a new customer account by providing the necessary information: **username**, **password**, **last name**, **first name**, **e-mail address**, **phone number**, and **shipping address**.

A registered customer can perform the following activities:
1. **Edit personal information** including password.
2. **Search for books** by any of the book's attributes (Customers may search books using the same criteria available to admin users).
3. **Manage shopping cart:**
   * Add books to a shopping cart.
   * View the items in the cart.
   * View the individual and total prices of the books in the cart.
   * Remove items from the cart.
4. **Check out a shopping cart:**
   * The customer is required to provide a credit card number and its expiry date. This transaction is completed successfully if the credit card information is valid.
   * The book's quantities in the store are updated according to this transaction (the system deducts purchased quantities from stock).
5. **View past orders:**
   * The customer can view all past orders in detail (order no, order date, books ISBN, books names, total price of the order, etc.).
6. **Logout of the system:**
   * Doing this will remove all the items in the current cart.

## IV. Additional Notes
* All integrity constraints must be preserved using database constraints and triggers.
* The system must be populated with sufficient sample data to fully demonstrate all features (for testing all components and complete system demo). Assume that the system stores book sales and other related data.
* The project report must include:
  * Implemented features.
  * The ERD diagram.
  * Relational schema.
  * Description of the logic of each user interface screen.
* The project must be developed by groups of four students, and each member must clearly identify their contributions (show their role in the project).
* No late submissions are allowed.

---

# Part 2: Team Work Plan (`Database_Project.pdf`)

**Order Processing System — Development Plan and Four-Person Work Distribution**  
**Alexandria University | Database Systems | Fall 2026**

**Objective:** Build an online bookstore with React + Vite, PHP + PDO, and a MySQL-compatible database (XAMPP). It supports Clients and multiple Admins, books, publishers, stock, publisher orders, cart, checkout, order history, and five Admin reports. The exact tables and columns are defined in the companion section *Unified Database Schema*.

**Work Model:** Each member owns a complete module: tables, PHP APIs, React screens, validation, and tests. All four work in parallel using the shared contracts of Section 7.

## 1. Technology and Architecture

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React + Vite, Bootstrap. |
| **Backend** | PHP endpoints returning JSON, PDO prepared statements. |
| **Database** | MySQL-compatible database from XAMPP; phpMyAdmin. |

```mermaid
flowchart TD
    A["React + Vite<br/>(screens, forms, tables)"] -->|HTTP / JSON| B["PHP API + PDO<br/>(authentication, validation, business logic)"]
    B -->|prepared SQL| C["Database<br/>(tables, keys, constraints, 5 triggers)"]
```

> **Note:** React never connects directly to the database. Every protected operation is authorized and validated in PHP.

## 2. Ownership at a Glance

| Member | Module | Tables | Main Ownership |
| :--- | :--- | :--- | :--- |
| **Person 1** | Users and Authentication | `Users`, `System_Settings`, `Admin_Registration_Requests` | Sign up / sign in with Account type (`Client` or `Admin`), first Admin, Admin approval, profile and profile image, roles, Admin reviewer validation triggers. |
| **Person 2** | Books, Publishers and Inventory | `Publishers`, `Authors`, `Books`, `Book_Authors`, `Publisher_Orders` | Catalog, stock, search, publisher orders, inventory triggers (part of the 5 system triggers). |
| **Person 3** | Cart, Orders and Integration | `Carts`, `Cart_Items`, `Customer_Orders`, `Order_Items` | Cart, checkout, order history, logout clearing, integration coordination. |
| **Person 4** | Admin Orders and Reports | *None* | Admin customer/order browser and the five reports. |

Each table, API group, and screen group has exactly one owner. Others use the agreed API or schema and never edit another member's module.

## 3. Person 1: Users and Authentication

**Goal:** Complete account and access-control module; other modules trust the role supplied by the backend.

### 3.1 Scope
1. **Sign Up** and **Sign In** both contain a required **Account type** selector: `Client` or `Admin`. The selector is only an API input; the stored value is `Users.Role`.
2. **Client sign-up:** username, password, last name, first name, e-mail, phone, and shipping address—all required; reject missing/invalid fields and duplicate username/e-mail (checked against `Users` and `Pending` Admin requests).
3. **First Admin:** while `System_Settings.first_admin_created` is `0`, the first Admin is created directly with no approval. The check-and-create runs in one transaction with the setting row locked (`SELECT ... FOR UPDATE`); afterwards the setting becomes `1`.
4. **Every later Admin (second, third, and so on):** no `Users` row is created; a `Pending` row is saved in `Admin_Registration_Requests`. Any existing Admin may approve or reject it (the second Admin is approved by the first; the third by the first or the second; and so on). Approval creates the `Users` row with the stored hash and records reviewer and time. Pending or rejected applicants never get access.
5. **Sign in:** verify the password with `password_verify` and that `Users.Role` equals the selected Account type; otherwise return a generic error. Sign out ends the session.
6. **Edit personal information** including password, for Clients and Admins. Optional profile image: validate type and size, safe filename, saved under `uploads/users/`, relative path in `Users.ProfileImage`.
7. Provide the shared PDO bootstrap and the Client-only / Admin-only authorization helpers used by all modules. **Never return `PasswordHash` to React.**

### 3.2 Screens
Sign Up and Sign In (with Account type), Admin request status, Admin pending-request review, Profile (Client and Admin).

**Deliverable:** SQL, PHP APIs, React screens, and tests for registration, login, profile, first Admin, Admin approval/rejection, and role restrictions. Show that a Pending applicant cannot enter Admin pages and a Client cannot call an Admin API.

## 4. Person 2: Books, Publishers and Inventory

**Goal:** Complete catalog and stock subsystem with automatic publisher replenishment.

### 4.1 Scope
1. Publishers with name, address, and telephone.
2. Books with ISBN, title, publisher, publication year, price, category (`Science`, `Art`, `Religion`, `History`, `Geography`), stock quantity, and threshold; one or more authors per book through `Book_Authors`.
3. Admin-only Add Book (with threshold and full integrity validation), Edit Book, and stock update after sales.
4. Search for both roles by ISBN, title, category, author, and publisher, showing book details and availability (one endpoint with optional filters; no duplicate rows for multi-author books).
5. Publisher order list, pending list, and confirmation; confirming adds the quantity to stock exactly once.
6. The **5 required triggers** across the database (3 inventory triggers owned by Person 2 + 2 reviewer-validation triggers on `Admin_Registration_Requests`).

### 4.2 Required Triggers (5 Total in Database)
1. `BEFORE UPDATE` on `Books`: reject any update that makes `StockQuantity` negative.
2. `AFTER UPDATE` on `Books`: insert one `Pending` publisher order of fixed quantity (`10`) only when stock crosses from above to below the threshold:
   ```sql
   OLD.StockQuantity > OLD.Threshold AND NEW.StockQuantity < NEW.Threshold
   ```
3. `AFTER UPDATE` on `Publisher_Orders`: when `Status` changes from `Pending` to `Confirmed`, add the ordered quantity to the book's stock; never again on later updates.
4. `BEFORE INSERT` on `Admin_Registration_Requests`: reject any insert where `ReviewedBy` is not `NULL` and does not reference a user with `Role = 'Admin'`.
5. `BEFORE UPDATE` on `Admin_Registration_Requests`: reject any update that changes `ReviewedBy` to a non-`NULL` user who does not have `Role = 'Admin'`.

Test each trigger with before/after values (above-to-below, above-to-equal, below-to-below, unrelated update) and test the full confirmation sequence.

### 4.3 Screens
Catalog/search and details, Add/Edit Book, Publisher management, Publisher Orders and Pending Orders, Confirm Order.

**Deliverable:** SQL, **5 tested triggers**, book and publisher APIs, screens, and test data. Show that negative stock is rejected, a threshold crossing creates one Pending order, and confirming it raises stock once.

## 5. Person 3: Cart, Customer Orders and Integration

**Goal:** Complete Client purchasing workflow and coordination of final integration.

### 5.1 Scope
1. Create/retrieve the Client's cart; add books, view items with individual and total prices, update quantity, remove items.
2. Checkout with credit-card number and expiry date validation (for example a Luhn check and a non-past expiry); **the card is never stored**.
3. Checkout runs in one transaction: lock the book rows (`SELECT ... FOR UPDATE`), verify availability, create the order, insert items with the current price as `UnitPrice`, deduct stock with `UPDATE Books` so the triggers fire, and empty the cart. Any failure rolls everything back. Totals are calculated on the server.
4. Order history and detailed order view (order number, date, ISBN, title, quantity, price, total); a Client sees only their own orders.
5. Logout ends the session and deletes all items of the current cart.

### 5.2 Screens
Shopping Cart, Checkout, Order Confirmation, My Orders, Order Details.

### 5.3 Integration Responsibility
Person 3 coordinates integration and does not implement other members' features: maintain the top-level React structure, routes, API base URL, and integration branch; replace mocks with real APIs; check CORS, sessions, JSON shapes, and protected routes; keep an issue list and assign each fix to its owner; run the tests of Section 9.

**Deliverable:** Cart, checkout transaction, order history, logout clearing, integrated entry point, integration checklist, and test results. Show a successful checkout and a failed checkout that leaves no partial order or stock change.

## 6. Person 4: Admin Orders and Reports

**Goal:** Give Admins a complete view of customer purchases and the five reports. Person 4 owns no table and only reads the shared tables.

### 6.1 Scope
1. Admin-only customer/order browser: search customers, open a customer, list all their past orders, open full order details (order number, customer, date, ISBN, title, quantity, unit price, total).
2. The five reports below, computed by SQL on real data; empty results are handled cleanly.

### 6.2 The Five Reports

| # | Report | Required Behavior |
| :---: | :--- | :--- |
| **1** | **Total Sales by Date Range** | Admin enters start and end dates (end date included). Show total copies sold $\sum \text{Quantity}$ and total price $\sum (\text{Quantity} \times \text{UnitPrice})$. |
| **2** | **Top 5 Customers, last 3 months** | Total purchase value per customer for the last three months (computed dynamically), sorted descending by amount, at most five rows. |
| **3** | **Top 3 Selling Books in a Category** | Admin selects a category; show rank, ISBN, title, and copies sold, descending. |
| **4** | **Orders Placed for a Book** | Admin enters an ISBN; show ISBN, title, and the number of publisher orders for it (customer purchases are not counted). |
| **5** | **Pending Publisher Orders** | Every publisher order with status `Pending`: order ID, ISBN, quantity, order date. |

Use prepared statements, clear column labels, and deterministic sorting. Protect every endpoint with Person 1's Admin authorization.

**Deliverable:** Admin order screens/APIs and five working reports with test records, including no-result cases.

## 7. Shared Contracts — Freeze Before Coding

### 7.1 Table Map

| Tables | Owner | Use |
| :--- | :--- | :--- |
| `Users`, `System_Settings`, `Admin_Registration_Requests` | Person 1 | Accounts |
| `Publishers`, `Authors`, `Books`, `Book_Authors`, `Publisher_Orders` | Person 2 | Catalog and stock |
| `Carts`, `Cart_Items`, `Customer_Orders`, `Order_Items` | Person 3 | Purchasing |

### 7.2 Data Contracts
JSON uses `camelCase`. Role values are `Admin` and `Client`.

```json
{ "userId": 15, "role": "Client", "firstName": "Ahmed", "lastName": "Ali" }
```

```json
{
  "isbn": "9781234567890",
  "title": "Database Systems",
  "price": 250.00,
  "stockQuantity": 20,
  "category": "Science"
}
```

```json
{
  "orderId": 1001,
  "customerId": 15,
  "orderDate": "2026-12-15",
  "totalAmount": 750.00
}
```

```json
{ "success": true, "message": "Operation completed successfully", "data": {} }
```

### 7.3 API Groups

| Owner | Endpoints |
| :--- | :--- |
| **Person 1** | `/api/auth/*`, `/api/profile/*`, `/api/admin-requests/*` |
| **Person 2** | `/api/books/*`, `/api/publishers/*`, `/api/publisher-orders/*` |
| **Person 3** | `/api/cart/*`, `/api/orders/checkout.php`, `/api/orders/my-orders.php` |
| **Person 4** | `/api/admin/orders/*`, `/api/reports/*` |

### 7.4 Mock-First Rule
Until a dependency is ready, use mocks that follow the frozen contracts (mock `Users`/`Books` for Person 3, sample orders for Person 4, a fixed Admin `UserID` for Person 2). Replace every mock with the real API before final testing.

## 8. Integration Plan
1. Freeze table map, keys, field names, roles, API routes, and JSON format; create the repository with one feature branch per member; agree on a small shared sample dataset.
2. Each member completes and tests their module alone.
3. Person 3 merges entry points and routes in this order: authentication, catalog/search, cart/checkout, Admin orders and reports.
4. Replace mocks, test sessions, permissions, and CORS, then run the system tests. Fix the source module, not a workaround elsewhere.

```text
OrderProcessingSystem/
├── frontend/src/
│   ├── auth/
│   ├── catalog/
│   ├── shopping/
│   ├── admin/
│   └── app/
├── backend/
│   ├── auth/
│   ├── books/
│   ├── publishers/
│   ├── cart/
│   ├── orders/
│   ├── reports/
│   ├── admin-orders/
│   └── config/
├── database/
└── uploads/users/
```

## 9. End-to-End System Tests
1. **Client flow:** register as Client, log in, edit profile, search, add to cart, change quantity, checkout, view the order, log out, and verify the cart is empty.
2. **Admin flow:** create the first Admin; verify first-Admin setup is closed; submit a second Admin request; approve it with the first Admin; verify the second Admin logs in; submit a third request and approve it with either Admin; test rejection and that a wrong Account type is refused at sign in.
3. **Trigger flow:** add a book with authors; try negative stock; cross the threshold; verify exactly one Pending publisher order; confirm it; verify stock rises once.
4. **Admin history flow:** view different Clients' orders as Admin; verify a Client cannot see other Clients' orders.
5. **Reports flow:** verify all five reports against manually calculated results.
6. **Failure flow:** force a checkout failure and verify full rollback; two Clients buying the last copy never make stock negative.

## 10. Project Report Contents
The final report contains: implemented features, the ERD diagram, the relational schema, the logic of each screen, and the role (contribution) of each of the four members. No late submission is allowed.

## 11. Team Rules
1. Every feature includes its database work, API, screen, validation, and tests.
2. No frontend-only validation: PHP and database constraints enforce the rules.
3. Use PDO prepared statements; hash passwords; never store card details or expose password hashes.
4. Do not edit another member's tables, APIs, or components; request a contract change instead.
5. A feature is complete only after its success, invalid-input, and permission/failure cases are tested.

---

# Part 3: Unified Database Schema and ERD (`Database Final Project Schema.pdf`)

**Database Systems Project | React + PHP PDO + MySQL/MariaDB | Four-person team**

This is the single database contract for the four team members: **12 tables**, their keys, constraints, and the **5 required triggers**. The executable SQL is supplied in Part 4 (`OrderProcessingSystem_Schema.sql`).

## 1. Rules for Using This Schema
1. This document is the canonical schema. Nobody renames tables or columns, changes data types, or adds/removes foreign keys on their own.
2. Each person implements the tables assigned in Section 2 (SQL usage, APIs, UI, and tests) but never a different schema.
3. All four members import the same SQL file into their local XAMPP database; a schema change needs agreement of all affected members, an update of this document and the SQL file, and a Git commit.
4. Use PDO prepared statements in PHP.

## 2. Table Ownership

| Owner | Tables | Responsibility |
| :--- | :--- | :--- |
| **Person 1** | `Users`, `System_Settings`, `Admin_Registration_Requests` | Sign up / sign in with Account type (`Client` or `Admin`), first Admin, Admin approval, profile and profile image, roles, Admin reviewer triggers. |
| **Person 2** | `Publishers`, `Authors`, `Books`, `Book_Authors`, `Publisher_Orders` | Catalog, stock, search, publisher orders, inventory triggers (part of the 5 triggers). |
| **Person 3** | `Carts`, `Cart_Items`, `Customer_Orders`, `Order_Items` | Cart, checkout, stock deduction, order history, logout cart clearing. |
| **Person 4** | *No tables* | Admin customer/order browser and the five reports over the shared tables. |

## 3. ER Diagram

*Legend:*
* **Person 1:** `System_Settings`, `Admin_Registration_Requests`, `Users`
* **Person 2:** `Publishers`, `Authors`, `Books`, `Book_Authors`, `Publisher_Orders`
* **Person 3:** `Carts`, `Cart_Items`, `Customer_Orders`, `Order_Items`
* Solid line: `NOT NULL` FK; Dashed line: nullable FK (`ReviewedBy`).

```mermaid
erDiagram
    System_Settings {
        VARCHAR_100 SettingKey PK
        VARCHAR_255 SettingValue
    }

    Users {
        INT_UNSIGNED UserID PK
        VARCHAR_50 Username UK
        VARCHAR_255 PasswordHash
        VARCHAR_50 FirstName
        VARCHAR_50 LastName
        VARCHAR_120 Email UK
        VARCHAR_25 Phone
        VARCHAR_255 ShippingAddress "NULL"
        ENUM Role
        VARCHAR_255 ProfileImage "NULL"
        TIMESTAMP CreatedAt
    }

    Admin_Registration_Requests {
        INT_UNSIGNED RequestID PK
        VARCHAR_50 Username UK
        VARCHAR_255 PasswordHash
        VARCHAR_50 FirstName
        VARCHAR_50 LastName
        VARCHAR_120 Email UK
        VARCHAR_25 Phone
        ENUM Status
        INT_UNSIGNED ReviewedBy FK "NULL"
        DATETIME ReviewedAt "NULL"
        VARCHAR_500 DecisionNote "NULL"
        TIMESTAMP CreatedAt
    }

    Publishers {
        INT_UNSIGNED PublisherID PK
        VARCHAR_150 PublisherName
        VARCHAR_255 Address
        VARCHAR_25 Phone
    }

    Authors {
        INT_UNSIGNED AuthorID PK
        VARCHAR_150 AuthorName
    }

    Books {
        VARCHAR_20 ISBN PK
        VARCHAR_200 Title
        INT_UNSIGNED PublisherID FK
        SMALLINT_UNSIGNED PublicationYear "NULL"
        DECIMAL_10_2 Price
        ENUM Category
        INT StockQuantity
        INT_UNSIGNED Threshold
    }

    Book_Authors {
        VARCHAR_20 ISBN PK, FK
        INT_UNSIGNED AuthorID PK, FK
    }

    Publisher_Orders {
        INT_UNSIGNED PublisherOrderID PK
        VARCHAR_20 ISBN FK
        INT_UNSIGNED Quantity
        DATETIME OrderDate
        ENUM Status
        DATETIME ConfirmedAt "NULL"
    }

    Carts {
        INT_UNSIGNED CartID PK
        INT_UNSIGNED UserID FK, UK
    }

    Cart_Items {
        INT_UNSIGNED CartID PK, FK
        VARCHAR_20 ISBN PK, FK
        INT_UNSIGNED Quantity
    }

    Customer_Orders {
        INT_UNSIGNED OrderID PK
        INT_UNSIGNED CustomerID FK
        DATETIME OrderDate
        VARCHAR_255 ShippingAddress
    }

    Order_Items {
        INT_UNSIGNED OrderItemID PK
        INT_UNSIGNED OrderID FK, UK
        VARCHAR_20 ISBN FK, UK
        INT_UNSIGNED Quantity
        DECIMAL_10_2 UnitPrice
    }

    Users |o..o{ Admin_Registration_Requests : "ReviewedBy (nullable)"
    Users ||--o| Carts : "UserID"
    Users ||--o{ Customer_Orders : "CustomerID"
    Carts ||--o{ Cart_Items : "CartID"
    Books ||--o{ Cart_Items : "ISBN"
    Customer_Orders ||--o{ Order_Items : "OrderID"
    Books ||--o{ Order_Items : "ISBN"
    Publishers ||--o{ Books : "PublisherID"
    Books ||--o{ Book_Authors : "ISBN"
    Authors ||--o{ Book_Authors : "AuthorID"
    Books ||--o{ Publisher_Orders : "ISBN"
```

## 4. Relational Schema

### 4.1 Foreign Keys
All foreign keys use `ON UPDATE CASCADE`.

| # | `Child.Column` | `Parent.Column` | `ON DELETE` | Nullable |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `Admin_Registration_Requests.ReviewedBy` | `Users.UserID` | `SET NULL` | Yes |
| 2 | `Books.PublisherID` | `Publishers.PublisherID` | `RESTRICT` | No |
| 3 | `Book_Authors.ISBN` | `Books.ISBN` | `CASCADE` | No |
| 4 | `Book_Authors.AuthorID` | `Authors.AuthorID` | `RESTRICT` | No |
| 5 | `Publisher_Orders.ISBN` | `Books.ISBN` | `RESTRICT` | No |
| 6 | `Carts.UserID` | `Users.UserID` | `CASCADE` | No |
| 7 | `Cart_Items.CartID` | `Carts.CartID` | `CASCADE` | No |
| 8 | `Cart_Items.ISBN` | `Books.ISBN` | `RESTRICT` | No |
| 9 | `Customer_Orders.CustomerID` | `Users.UserID` | `RESTRICT` | No |
| 10 | `Order_Items.OrderID` | `Customer_Orders.OrderID` | `CASCADE` | No |
| 11 | `Order_Items.ISBN` | `Books.ISBN` | `RESTRICT` | No |

### 4.2 Person 1 Tables

#### `Users`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `UserID` | `INT UNSIGNED` | PK | Identifier (`AUTO_INCREMENT`). |
| `Username` | `VARCHAR(50)` | UQ | Login name. |
| `PasswordHash` | `VARCHAR(255)` | | PHP `password_hash` output; never plain text. |
| `FirstName` | `VARCHAR(50)` | | First name. |
| `LastName` | `VARCHAR(50)` | | Last name. |
| `Email` | `VARCHAR(120)` | UQ | Unique e-mail. |
| `Phone` | `VARCHAR(25)` | | Phone number. |
| `ShippingAddress` | `VARCHAR(255)` | NULL | Nullable only because Admins need none; PHP requires it for Clients. |
| `Role` | `ENUM` | | `Admin` or `Client`; default `Client`. |
| `ProfileImage` | `VARCHAR(255)` | NULL | Relative path of the profile image. |
| `CreatedAt` | `TIMESTAMP` | | Creation time. |

#### `System_Settings`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `SettingKey` | `VARCHAR(100)` | PK | Setting name, including `first_admin_created`. |
| `SettingValue` | `VARCHAR(255)` | | Setting value; the SQL inserts `first_admin_created` $= 0$. |

#### `Admin_Registration_Requests`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `RequestID` | `INT UNSIGNED` | PK | Request identifier. |
| `Username` | `VARCHAR(50)` | UQ | Requested username. |
| `PasswordHash` | `VARCHAR(255)` | | Hash kept while the request is pending. |
| `FirstName` | `VARCHAR(50)` | | First name. |
| `LastName` | `VARCHAR(50)` | | Last name. |
| `Email` | `VARCHAR(120)` | UQ | Requested e-mail. |
| `Phone` | `VARCHAR(25)` | | Phone number. |
| `Status` | `ENUM` | | `Pending` (default), `Approved`, or `Rejected`. |
| `ReviewedBy` | `INT UNSIGNED` | FK, NULL | `Users.UserID` of the Admin who decided. |
| `ReviewedAt` | `DATETIME` | NULL | Decision time. |
| `DecisionNote` | `VARCHAR(500)` | NULL | Reason for the decision. |
| `CreatedAt` | `TIMESTAMP` | | Request time. |

### 4.3 Person 2 Tables

#### `Publishers`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `PublisherID` | `INT UNSIGNED` | PK | Publisher identifier. |
| `PublisherName` | `VARCHAR(150)` | | Publisher name. |
| `Address` | `VARCHAR(255)` | | Publisher address. |
| `Phone` | `VARCHAR(25)` | | Publisher telephone. |

#### `Authors`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `AuthorID` | `INT UNSIGNED` | PK | Author identifier. |
| `AuthorName` | `VARCHAR(150)` | | Author name. |

#### `Books`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `ISBN` | `VARCHAR(20)` | PK | Book identifier. |
| `Title` | `VARCHAR(200)` | | Title (indexed). |
| `PublisherID` | `INT UNSIGNED` | FK | References `Publishers`. |
| `PublicationYear` | `SMALLINT UNSIGNED` | NULL | Publication year. |
| `Price` | `DECIMAL(10,2)` | | Selling price; `CHECK (Price > 0)`. |
| `Category` | `ENUM` | | `Science`, `Art`, `Religion`, `History`, or `Geography` (indexed). |
| `StockQuantity` | `INT` | | Stock, default `0`; never negative (`CHECK` and trigger). |
| `Threshold` | `INT UNSIGNED` | | Minimum stock to maintain, default `5`; entered when the book is added. |

#### `Book_Authors`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `ISBN` | `VARCHAR(20)` | PK, FK | References `Books`. |
| `AuthorID` | `INT UNSIGNED` | PK, FK | References `Authors`; composite PK prevents duplicate pairs. |

#### `Publisher_Orders`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `PublisherOrderID` | `INT UNSIGNED` | PK | Order identifier. |
| `ISBN` | `VARCHAR(20)` | FK | Book being replenished. |
| `Quantity` | `INT UNSIGNED` | | Quantity ordered; `CHECK (Quantity > 0)`. |
| `OrderDate` | `DATETIME` | | Order date, default now. |
| `Status` | `ENUM` | | `Pending` (default) or `Confirmed`. |
| `ConfirmedAt` | `DATETIME` | NULL | Confirmation time. |

### 4.4 Person 3 Tables

#### `Carts`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `CartID` | `INT UNSIGNED` | PK | Cart identifier. |
| `UserID` | `INT UNSIGNED` | FK, UQ | One cart per user; PHP ensures the user is a Client. |

#### `Cart_Items`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `CartID` | `INT UNSIGNED` | PK, FK | Cart containing the item. |
| `ISBN` | `VARCHAR(20)` | PK, FK | Book in the cart. |
| `Quantity` | `INT UNSIGNED` | | Requested quantity; `CHECK` $> 0$. |

#### `Customer_Orders`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `OrderID` | `INT UNSIGNED` | PK | Order identifier. |
| `CustomerID` | `INT UNSIGNED` | FK | References `Users.UserID`. |
| `OrderDate` | `DATETIME` | | Purchase date/time, default now. |
| `ShippingAddress` | `VARCHAR(255)` | | Address snapshot for this order. |

#### `Order_Items`
| Column | Type | Key | Meaning |
| :--- | :--- | :--- | :--- |
| `OrderItemID` | `INT UNSIGNED` | PK | Order line identifier. |
| `OrderID` | `INT UNSIGNED` | FK, $\text{UQ}^*$ | References `Customer_Orders`. $^*$`UNIQUE (OrderID, ISBN)`. |
| `ISBN` | `VARCHAR(20)` | FK, $\text{UQ}^*$ | References `Books`. |
| `Quantity` | `INT UNSIGNED` | | Copies purchased; `CHECK` $> 0$. |
| `UnitPrice` | `DECIMAL(10,2)` | | Price at purchase time; `CHECK` $\ge 0$. |

## 5. Account Types, Sign Up, Sign In and Admin Approval

The Sign Up and Sign In screens both contain a required **Account type** selector with two options: `Client` and `Admin`. The selector is only an API input; the stored value is `Users.Role`.

1. **Client sign-up:** username, password, last name, first name, e-mail, phone, and shipping address are required. After checking that username and e-mail are free in `Users` and among `Pending` requests, PHP inserts a `Users` row with `Role = 'Client'` and a hashed password.
2. **First Admin:** while `first_admin_created` is `0`, the Admin is created directly in `Users` with no approval. In one transaction PHP locks the setting row (`SELECT ... FOR UPDATE`), re-checks that it is `0`, inserts the `Users` row, and sets the value to `1`. If two people try at once, only one wins; the other follows the next rule.
3. **Every later Admin (second, third, and so on):** no `Users` row is created; PHP inserts a `Pending` row in `Admin_Registration_Requests`. The applicant cannot sign in until approved.
4. **Approval:** any existing Admin can approve or reject any `Pending` request (the second Admin by the first; the third by the first or the second; and so on). In one transaction PHP locks the request row, checks it is still `Pending`, inserts the `Users` row (`Role = 'Admin'`, copying the data and hash), and sets `Status = 'Approved'` with `ReviewedBy`, `ReviewedAt`, and `DecisionNote`. Rejection only sets `Status = 'Rejected'` with the same review columns. An Admin cannot approve their own request.
5. **Re-applying after rejection:** the rejected applicant updates the same row back to `Pending`, clearing `ReviewedBy`, `ReviewedAt`, and `DecisionNote`.
6. **Sign in:** the user selects the Account type and enters username and password. PHP checks `password_verify` and that `Users.Role` equals the selected type; otherwise it refuses with a generic error. Pending or rejected applicants have no `Users` row and cannot sign in. The session stores `UserID` and `Role`, and every protected API checks the session `Role`.

## 6. Reports Mapping (Person 4)

Reports use existing tables only; no report tables are created.
* **Total sales in a period:** `Customer_Orders.OrderDate`, `Order_Items.Quantity`, `Order_Items.UnitPrice`.
* **Top 5 Clients in the last 3 months:** `Customer_Orders.CustomerID`, `Customer_Orders.OrderDate`, `Order_Items.Quantity`, `Order_Items.UnitPrice`, `Users`.
* **Top 3 selling books in a category:** `Books.Category`, `Order_Items.ISBN`, `Order_Items.Quantity`.
* **Number of publisher orders of a book:** `Publisher_Orders.ISBN`.
* **Pending publisher orders:** `PublisherOrderID`, `ISBN`, `Quantity`, `OrderDate`, `Status = 'Pending'`.

## 7. Lab Requirements Coverage

| Lab Requirement | Implemented By |
| :--- | :--- |
| Book data; one or more authors; category is one of five values | `Books`, `Authors`, `Book_Authors`; `Books.Category` `ENUM` (`Science`, `Art`, `Religion`, `History`, `Geography`). |
| Publisher name, address, telephone | `Publishers`. |
| Book orders from publishers | `Publisher_Orders`. |
| Add a book with threshold and full integrity validation | `Books.Threshold`; `NOT NULL`, FK to `Publishers`, `ENUM`, `CHECK (Price > 0)`. |
| Modify a book; update stock; stock never negative | `UPDATE Books`; `BEFORE UPDATE` trigger and `CHECK (StockQuantity >= 0)`. |
| Automatic constant-quantity order when stock drops from above to below the threshold | `AFTER UPDATE` trigger on `Books` inserts a `Pending` `Publisher_Orders` row (quantity `10`). |
| Confirm an order; quantity added to stock | Status `Pending` $\rightarrow$ `Confirmed`; `AFTER UPDATE` trigger on `Publisher_Orders` adds the quantity to `Books`. |
| Search by ISBN, title, category, author, publisher with availability | `Books` joined with `Book_Authors`, `Authors`, `Publishers`; availability is `StockQuantity`. |
| Five Admin reports | Queries over `Customer_Orders`, `Order_Items`, `Books`, `Users`, `Publisher_Orders` (Section 6). |
| Client sign-up with the seven attributes; only registered users sign in | `Users` and the sign-up/sign-in flow with the Account type selector (Section 5). |
| Two user types; Admin privileges; multiple Admins with approval | `Users.Role`, `System_Settings`, `Admin_Registration_Requests`. |
| Edit personal information including password and profile image | `UPDATE Users` (new `PasswordHash`; `ProfileImage` path). |
| Cart: add, view with individual and total prices, remove | `Carts` and `Cart_Items`; prices from `Books.Price`; totals calculated. |
| Checkout with credit card and expiry; deduct stock | PHP validation (nothing stored); one transaction creates `Customer_Orders` and `Order_Items`, runs `UPDATE Books` (triggers apply), and empties the cart. |
| View past orders in detail | `Customer_Orders`, `Order_Items` (`UnitPrice` snapshot), and `Books`; total calculated. |
| Logout removes all cart items | `DELETE` of the user's `Cart_Items` rows. |
| Constraints through database constraints and triggers | PK, FK, `UNIQUE`, `NOT NULL`, `ENUM`, `CHECK`, and the **5 triggers**. |
| Sample data for a full demo | Separate seed script run after the schema, including sales history so all five reports return results. |

## 8. Design Decisions
1. **Normalization (3NF):** authors are in `Authors` and `Book_Authors` (no comma-separated values); publisher data only in `Publishers`; account data only in `Users`; `Publisher_Orders` stores `ISBN` but not `PublisherID`.
2. **Snapshots:** `Order_Items.UnitPrice` and `Customer_Orders.ShippingAddress` keep purchase-time values. The order total is calculated from order lines, never stored.
3. **No Payment table:** card validation is simulated; the card number and CVV are never stored.
4. **No report tables:** reports are queries.

## 9. Constraints and PHP Rules

### 9.1 Enforced by the Database
* Unique username and e-mail in `Users` and in `Admin_Registration_Requests`; one cart per user.
* Foreign keys with the `ON DELETE` actions listed in Section 4.1; composite primary keys for `Book_Authors` and `Cart_Items`; `UNIQUE (OrderID, ISBN)`.
* `ENUM` for `Users.Role`, request `Status`, `Books.Category`, and `Publisher_Orders.Status`.
* `CHECK` constraints: `Books.Price > 0`, `Books.StockQuantity` $\ge 0$, `Publisher_Orders.Quantity > 0`, `Cart_Items.Quantity > 0`, `Order_Items.Quantity > 0`, `Order_Items.UnitPrice` $\ge 0$.
* Explicit indexes on `Books (Title)` and `Books (Category)` (in addition to automatic indexes created by Primary Keys, Unique constraints, and Foreign Keys).
* The **5 triggers** of Section 10.

### 9.2 Enforced by PHP
* Sign-up and sign-in follow Section 5, including the one-time first-Admin rule and approval by any existing Admin.
* Client sign-up requires all seven fields; a username or e-mail is checked against `Users` and `Pending` requests.
* PHP validates `ENUM` values and numeric limits first, so users get clear messages; passwords use `password_hash` and `password_verify`.
* Only Clients use cart and checkout; only Admins manage books, publisher orders, Admin approvals, reports, and the customer/order browser.
* Checkout validates the card number and expiry (for example a Luhn check and a non-past date) and never stores them. It runs in one transaction that locks the book rows (`SELECT ... FOR UPDATE`), calculates totals on the server, inserts the order and its items with the current price, deducts stock with `UPDATE Books` (triggers fire), empties the cart, and rolls back on any failure.
* Logout deletes every `Cart_Items` row of the user's cart.
* A publisher order is confirmed only by an Admin and only while `Pending`, with:
  ```sql
  UPDATE Publisher_Orders
  SET Status = 'Confirmed', ConfirmedAt = CURRENT_TIMESTAMP
  WHERE PublisherOrderID = ? AND Status = 'Pending';
  ```

## 10. Required Database Triggers (5 Triggers)

1. **`trg_books_no_negative_stock` (`BEFORE UPDATE` on `Books`):** Rejects any update that sets `StockQuantity < 0`.
2. **`trg_books_create_replenishment` (`AFTER UPDATE` on `Books`):** Inserts one `Pending` `Publisher_Orders` row of fixed quantity `10` only when:
   ```sql
   OLD.StockQuantity > OLD.Threshold AND NEW.StockQuantity < NEW.Threshold
   ```
3. **`trg_publisher_order_confirmed` (`AFTER UPDATE` on `Publisher_Orders`):** When `Status` changes from `Pending` to `Confirmed`, adds `Quantity` to the book's stock; later updates of a `Confirmed` order add nothing.
4. **`trg_admin_req_reviewer_is_admin_ins` (`BEFORE INSERT` on `Admin_Registration_Requests`):** Ensures that if `ReviewedBy` is provided on insert, the referenced user exists in `Users` with `Role = 'Admin'`.
5. **`trg_admin_req_reviewer_is_admin_upd` (`BEFORE UPDATE` on `Admin_Registration_Requests`):** Ensures that if `ReviewedBy` is updated to a non-`NULL` value, the referenced user exists in `Users` with `Role = 'Admin'`.

> The quantity `10` is the team's agreed value because the brief asks for a fixed quantity without giving a number. If the instructor specifies another number, change it once in the SQL file and notify all four members.

## 11. Local Work and Integration
1. Keep this document and the SQL file in the Git repository (folder `database/`).
2. Each member imports the same SQL file into a local database named `OrderProcessingSystem` with phpMyAdmin; local test data may differ.
3. Other modules read shared tables only through the agreed schema and APIs and never redefine them.
4. For final integration, create one clean database from the same SQL file, load the shared test data, and connect the integrated backend to it.

*One canonical schema, four local copies during development, one shared instance for final integration.*

---

# Part 4: Executable SQL Schema (`OrderProcessingSystem Schema.sql`)

```sql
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
    IF OLD.StockQuantity > OLD.Threshold AND NEW.StockQuantity < NEW.Threshold THEN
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
```