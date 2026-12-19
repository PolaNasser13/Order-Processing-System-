# OrderProcessingSystem (AlexBook)

Online bookstore built for a database course.

## Stack

- Frontend: React 19 + Vite (JavaScript), dev server on port 5173 proxying `/api` and `/uploads`
- Backend: plain PHP 8.2 + PDO (plain functions only, no Composer, no framework, no classes)
- Database: MariaDB 10.4 (XAMPP), 12 InnoDB tables, 5 triggers

## Setup

1. Clone into `C:\xampp\htdocs\OrderProcessingSystem`
2. Start Apache and MariaDB in XAMPP
3. Run `database\reset_demo.bat` to create the schema and load demo seeds (or `database\reset_empty.bat` for an empty database where the first Admin signup creates the initial Admin directly)
4. Dev password for all seeded users in `database/seeds/01_users.sql`: `Password@123`
5. Run `cd frontend`, `npm install`, `npm run dev`
6. Open http://localhost:5173

## Ownership and Integration Status

| Person | Backend API | Queries | Frontend | Status |
| --- | --- | --- | --- | --- |
| Person 1 | `backend/api/auth`, `backend/api/profile`, `backend/api/admin-requests` | `backend/queries/users.php` | `frontend/src/auth` | LIVE |
| Person 2 | `backend/api/books`, `backend/api/publishers`, `backend/api/publisher-orders` | `backend/queries/books.php`, `backend/queries/bookInput.php`, `backend/queries/publishers.php`, `backend/queries/publisherOrders.php` | `frontend/src/catalog` | LIVE |
| Person 3 | `backend/api/cart`, `backend/api/orders` | `backend/queries/cart.php`, `backend/queries/orders.php` | `frontend/src/shopping`, `frontend/src/app`, `frontend/src/shared` | LIVE |
| Person 4 | `backend/api/admin`, `backend/api/reports` | `backend/queries/adminOrders.php`, `backend/queries/reports.php` | `frontend/src/admin` | MOCK (not started) |

## Shared Core Helpers

- `backend/config/database.php`: `db()` PDO singleton with strict SQL mode (`STRICT_ALL_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,NO_ENGINE_SUBSTITUTION`).
- `backend/core/bootstrap.php`: timezone (`Africa/Cairo`), JSON header, strict session cookie settings (`HttpOnly`, `SameSite=Lax`, `use_strict_mode=1`), error-to-exception conversion, and global exception mapping (rollback open tx; `45000`, `1062`, `1213`, `1205` -> 409; `RuntimeException` 400..499 -> matching code; others -> 500).
- `backend/core/http.php`: `send()`, `ok()`, `fail()`, `abort()`, `requireMethod()`, `jsonInput()`, `requestInput()`, `toInt()`, `toCents()`, `fromCents()`.
- `backend/core/auth.php`: `currentUserId()`, `currentRole()`, `loginSession()`, `logoutSession()`, `requireLogin()`, `requireClient()`, `requireAdmin()`.
- `backend/core/validation.php`: `cleanUsername()`, `cleanPassword()`, `cleanEmail()`, `cleanName()`, `cleanPhone()`, `cleanAddress()`, `cleanText()`, `cleanIsbn()`, `cleanYear()`, `cleanPrice()`, `cleanInt()`, `cleanEnum()`, `cleanCategory()`, `cleanDate()`, `cleanDateRange()`, `cleanCardNumber()`, `cleanExpiry()`, `likeEscape()`.
- `backend/core/upload.php`: `saveUploadedImage()`, `deleteFileQuietly()`, `bookCoverUrl()`.
- `backend/queries/system.php`: `dbPing()`.

## Status Codes and Response Contract

- Envelope: `{ "success": true|false, "message": "...", "data": ... }` with camelCase keys. Empty object responses and errors send `data: {}`; lists stay `[]`.
- `200`: success.
- `400`: invalid input or malformed JSON.
- `401`: no active session (or deleted user session).
- `403`: wrong role, wrong credentials at sign-in (`Invalid username, password or account type`), or self-review attempt.
- `404`: resource not found.
- `405`: wrong HTTP method.
- `409`: duplicate, insufficient stock, trigger rejection (`45000`), already decided/confirmed, deadlock/lock timeout.
- `500`: unexpected server error.

## Cover and Profile Image Contract

- `Books.CoverImage` stores a path relative to `uploads/`, such as `books/<isbn>_<rand>.<jpg|png|webp>`.
- Every book response (`search`, `detail`, `cart/view`, `orders/my-orders`) computes `coverUrl` via `bookCoverUrl($row['CoverImage'])`, returning `"/uploads/books/<file>?v=<mtime>"` or `null` when empty or missing.
- `Users.ProfileImage` stores a path relative to `uploads/`, such as `users/u<userId>_<rand>.<jpg|png|webp>`, returned in `profileImage` (or `""` when empty).
- Both `uploads/books/.htaccess` and `uploads/users/.htaccess` disable directory listing and script execution.

## Database and Tests

- `database\reset_empty.bat`: resets the database with schema only.
- `database\reset_demo.bat`: resets the database with schema and all seed files (`01_users.sql`, `02_catalog.sql`, `03_orders.sql`).
- `C:\xampp\php\php.exe tests\php\validation_test.php`: runs validation boundary tests (93 assertions).
- `C:\xampp\php\php.exe tests\php\run_all.php`: runs the full G1 to G19 automated test suite (5,171 assertions) and writes `tests/RESULTS.md`.
- `Get-Content -Raw database\tests\triggers.sql | C:\xampp\mysql\bin\mysql.exe -u root --force OrderProcessingSystem`: runs all database trigger checks inside a rolled-back transaction.
- `Get-Content -Raw tests\p3_checks.sql | C:\xampp\mysql\bin\mysql.exe -u root OrderProcessingSystem`: prints verification queries for carts, stock, publisher orders, orders, and negative-stock count.
- REST Client collections live in `tests/http/p1_auth.http`, `tests/http/p2_catalog.http`, and `tests/http/p3_cart_orders.http`.

## Project Rules

1. No SQL inside `backend/api/`. All SQL lives in `backend/queries/*.php` as plain functions calling `db()`.
2. Always PDO prepared statements with `?` placeholders.
3. All validation lives in `backend/core/validation.php`.
4. Never return `PasswordHash`, never store or log card data, regenerate session ID on sign-in.
5. Do not edit files owned by Person 4 while Person 4 is in progress.
