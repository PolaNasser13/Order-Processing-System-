# Frontend API Integration Guide

Person 1, Person 2, and Person 3 modules are live against the PHP backend under `backend/api/`. Only Person 4 (`frontend/src/admin/api.js`) still runs with `useMocks = true` until its PHP endpoints are implemented.

## Endpoint Contract Table

| Module | Function | Method & Path | Owner | Status |
| :--- | :--- | :--- | :--- | :--- |
| `auth` | `getCurrentUser` | `GET /api/auth/me.php` | Person 1 | LIVE |
| `auth` | `signInUser` | `POST /api/auth/login.php` | Person 1 | LIVE |
| `auth` | `signUpUser` | `POST /api/auth/register.php` | Person 1 | LIVE |
| `auth` | `logoutUser` | `POST /api/auth/logout.php` | Person 1 | LIVE |
| `auth` | `requestStatus` | `POST /api/auth/request-status.php` | Person 1 | LIVE |
| `auth` | `reapplyAdminRequest` | `POST /api/auth/reapply.php` | Person 1 | LIVE |
| `auth` | `getProfile` | `GET /api/profile/view.php` | Person 1 | LIVE |
| `auth` | `updateProfile` | `POST /api/profile/update.php` | Person 1 | LIVE |
| `auth` | `listAdminRequests` | `GET /api/admin-requests/list.php` | Person 1 | LIVE |
| `auth` | `decideAdminRequest` | `POST /api/admin-requests/decide.php` | Person 1 | LIVE |
| `catalog` | `searchBooks` | `GET /api/books/search.php` | Person 2 | LIVE |
| `catalog` | `getBookByIsbn` | `GET /api/books/detail.php` | Person 2 | LIVE |
| `catalog` | `saveBook` (create) | `POST /api/books/create.php` | Person 2 | LIVE |
| `catalog` | `saveBook` (update) | `POST /api/books/update.php` | Person 2 | LIVE |
| `catalog` | `listPublishers` | `GET /api/publishers/list.php` | Person 2 | LIVE |
| `catalog` | `savePublisher` | `POST /api/publishers/save.php` | Person 2 | LIVE |
| `catalog` | `listPublisherOrders` | `GET /api/publisher-orders/list.php` | Person 2 | LIVE |
| `catalog` | `confirmPublisherOrder` | `POST /api/publisher-orders/confirm.php` | Person 2 | LIVE |
| `shopping` | `viewCart` | `GET /api/cart/view.php` | Person 3 | LIVE |
| `shopping` | `addToCart` | `POST /api/cart/add.php` | Person 3 | LIVE |
| `shopping` | `updateCartItem` | `POST /api/cart/update.php` | Person 3 | LIVE |
| `shopping` | `removeCartItem` | `POST /api/cart/remove.php` | Person 3 | LIVE |
| `shopping` | `checkoutOrder` | `POST /api/orders/checkout.php` | Person 3 | LIVE |
| `shopping` | `getMyOrders` | `GET /api/orders/my-orders.php` | Person 3 | LIVE |
| `admin` | `searchCustomers` | `GET /api/admin/orders/customers.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getCustomerOrders` | `GET /api/admin/orders/customer-orders.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getAdminOrderDetail` | `GET /api/admin/orders/detail.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getSalesReport` | `GET /api/reports/sales.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getTopCustomersReport` | `GET /api/reports/top-customers.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getTopBooksReport` | `GET /api/reports/top-books.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getBookOrdersReport` | `GET /api/reports/book-orders.php` | Person 4 | MOCK (pending owner confirmation) |
| `admin` | `getPendingOrdersReport` | `GET /api/reports/pending-orders.php` | Person 4 | MOCK (pending owner confirmation) |

## Dependencies to Confirm

1. Exact PHP endpoint filenames under `/api/auth/*`, `/api/profile/*`, `/api/admin-requests/*` (Person 1), `/api/books/*`, `/api/publishers/*`, `/api/publisher-orders/*` (Person 2), and `/api/admin/orders/*`, `/api/reports/*` (Person 4).
2. Logout and cart clearing coordination between Person 1 (`/api/auth/logout.php`) and Person 3 (`Cart_Items` rows deleted for the signed-out Client on logout).
3. `GET /api/auth/me.php` is the live session authority endpoint; `{ userId, role, firstName, lastName, profileImage }` is kept in `sessionStorage` (`alexbook_user`) only for routing convenience until `me.php` resolves.
4. Currency is not specified in the documentation, so `formatPrice()` in `frontend/src/shared/format.js` displays two decimal digits without a currency symbol.
5. `Profile.jsx` uses the `/uploads` Vite proxy (`/OrderProcessingSystem/uploads/...`) for `Users.ProfileImage` files saved under `uploads/users/`.
6. **Book cover image (Person 2):** stored in the `Books.CoverImage` column as a path relative to `uploads/`, such as `books/<isbn>_<rand>.<jpg|png|webp>` (same convention as `Users.ProfileImage`). Every response containing a book returns `coverUrl` computed by `bookCoverUrl()` (`"/uploads/books/<isbn>_<rand>.<ext>?v=<mtime>"` or `null` when empty or missing). Upload via multipart `POST` (key `cover`, max 2 MB; keep the existing cover when omitted on edit). The backend validates MIME with `finfo` and `getimagesize` and derives the extension from the MIME type; the ISBN is read-only on edit.

## Status Codes and Shared Core

- Envelope: `{ success, message, data }` with camelCase keys; errors and empty `ok()` send `data: {}`, lists send `[]`.
- Status codes: `200` ok, `400` invalid input, `401` no session, `403` wrong role / wrong credentials at sign-in / self-review, `404` not found, `405` wrong method, `409` conflict (duplicate, stock, trigger `45000`, already decided, deadlock), `500` unexpected.
- Core helpers live under `backend/core/` (`bootstrap.php`, `http.php`, `auth.php`, `validation.php`, `upload.php`) and `backend/config/database.php` (`db()`).

## Running Resets and Tests

- `database\reset_empty.bat`: schema only.
- `database\reset_demo.bat`: schema plus `01_users.sql`, `02_catalog.sql`, `03_orders.sql`.
- `C:\xampp\php\php.exe tests\php\run_all.php`: runs G1 to G19 and writes `tests/RESULTS.md`.

## Validation Rules the Backend Must Repeat

Frontend validation in `frontend/src/shared/validation.js` provides immediate feedback only. **The backend stays the sole authority and must repeat every rule below** (no frontend-only validation). All typed text is English/ASCII only; non-Latin text (such as Arabic) is rejected.

| Field | Owner | Rule |
| :--- | :--- | :--- |
| Username (sign-up) | Person 1 | Required, 3–20 chars, starts with ASCII letter, `[A-Za-z0-9_.-]` |
| Username (sign-in) | Person 1 | Required, starts with ASCII letter, `[A-Za-z0-9_.-]`, max 20 chars |
| Password (sign-up / profile) | Person 1 | Printable ASCII only (`0x21–0x7E`, no spaces), 8–64 chars (optional when blank on profile) |
| Password (sign-in) | Person 1 | Required, printable ASCII only (`0x21–0x7E`, no spaces), max 64 chars (`signInMinLength = 0`) |
| Email | Person 1 | Required, ASCII only, max 120 chars, one `@`, local 1–64 `[A-Za-z0-9._%+-]` (no leading/trailing/`..`), domain labels `[A-Za-z0-9-]` (no leading/trailing `-`), ≥ 1 dot, TLD letters ≥ 2 |
| First / Last name | Person 1 | Required, max 50 chars, `[A-Za-z '.-]`, collapse repeated spaces |
| Phone (user / publisher) | Person 1, 2 | Required, digits only, 10–15 digits |
| Shipping address / publisher address | Person 1, 2 | Required, 5–200 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+]` |
| Profile image / book cover | Person 1, 2 | Optional, `image/jpeg`, `image/png`, or `image/webp`, max 2 MB |
| Admin decision note | Person 1 | Optional, max 200 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+]` |
| Book ISBN (form / report) | Person 2, 4 | Required, digits only, exactly 13 digits |
| Book ISBN (search) | Person 2 | Optional, digits only, max 13 digits |
| Book title | Person 2 | Required, max 200 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+]` |
| Publisher name | Person 2 | Required, max 150 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+]` |
| Book search title / author / publisher | Person 2 | Optional, trimmed, max 100 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+]` |
| Book author(s) | Person 2 | At least 1 non-empty author, each max 50 chars, `[A-Za-z '.-]`, collapse repeated spaces (sent as `authors[]` in `FormData` when a cover is attached) |
| Book category / publisher select | Person 2 | Required; category in allowed set (`Science`, `Art`, `Religion`, `History`, `Geography`), valid `publisherId` |
| Publication year | Person 2 | Optional, 4 digits, `1450` to `currentYear + 1` |
| Price | Person 2 | Required, numeric `> 0`, `<= 99999.99`, max 2 decimals |
| Stock quantity / threshold | Person 2 | Required, integer `>= 0` and `<= 100000` |
| Cart quantity | Person 3 | Integer `>= 1`, `<= 100000`, and `<= stockQuantity` (`Only n in stock`) |
| Card number (checkout) | Person 3 | Client checks 13–19 digits (grouped for display, never persisted); **server performs Luhn and 13–19 digit validation** |
| Expiry (checkout) | Person 3 | Client checks 4 digits only (`MM/YY`, never persisted); **server validates month range and non-past date** |
| Customers search | Person 4 | Optional, trimmed, max 100 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+@_]` |
| Sales report dates | Person 4 | Valid `YYYY-MM-DD` start and end dates, `endDate >= startDate` |
| Top books report category | Person 4 | Must match allowed category list |
