# Frontend API Integration Guide

All modules currently run with `useMocks = true` in each module's `api.js` until the PHP endpoints under `backend/api/` are implemented.

## Endpoint Contract Table

| Module | Function | Method & Path | Owner | Status |
| :--- | :--- | :--- | :--- | :--- |
| `auth` | `signInUser` | `POST /api/auth/login.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `signUpUser` | `POST /api/auth/register.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `logoutUser` | `POST /api/auth/logout.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `getProfile` | `GET /api/profile/view.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `updateProfile` | `POST /api/profile/update.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `listAdminRequests` | `GET /api/admin-requests/list.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `decideAdminRequest` | `POST /api/admin-requests/decide.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `requestStatus` | `POST /api/auth/request-status.php` | Person 1 | MOCK (pending owner confirmation) |
| `auth` | `reapplyAdminRequest` | `POST /api/auth/reapply.php` | Person 1 | MOCK (pending owner confirmation) |
| `catalog` | `searchBooks` | `GET /api/books/search.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `getBookByIsbn` | `GET /api/books/detail.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `saveBook` (new) | `POST /api/books/create.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `saveBook` (edit) | `POST /api/books/update.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `listPublishers` | `GET /api/publishers/list.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `savePublisher` | `POST /api/publishers/save.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `listPublisherOrders` | `GET /api/publisher-orders/list.php` | Person 2 | MOCK (pending owner confirmation) |
| `catalog` | `confirmPublisherOrder` | `POST /api/publisher-orders/confirm.php` | Person 2 | MOCK (pending owner confirmation) |
| `shopping` | `viewCart` | `GET /api/cart/view.php` | Person 3 | MOCK (P3 contract frozen; PHP next) |
| `shopping` | `addToCart` | `POST /api/cart/add.php` | Person 3 | MOCK (P3 contract frozen; PHP next) |
| `shopping` | `updateCartItem` | `POST /api/cart/update.php` | Person 3 | MOCK (P3 contract frozen; PHP next) |
| `shopping` | `removeCartItem` | `POST /api/cart/remove.php` | Person 3 | MOCK (P3 contract frozen; PHP next) |
| `shopping` | `checkoutOrder` | `POST /api/orders/checkout.php` | Person 3 | MOCK (P3 contract frozen; PHP next) |
| `shopping` | `getMyOrders` | `GET /api/orders/my-orders.php` | Person 3 | MOCK (P3 contract frozen; PHP next) |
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
3. No "current user" endpoint exists in the documentation, so `{ userId, role, firstName, lastName }` is kept in `sessionStorage` for routing convenience only; PHP remains the sole authority via session cookies.
4. Currency is not specified in the documentation, so `formatPrice()` in `frontend/src/shared/format.js` displays two decimal digits without a currency symbol.
5. `Profile.jsx` uses the `/uploads` Vite proxy (`/OrderProcessingSystem/uploads/...`) for `Users.ProfileImage` files saved under `uploads/users/`.
6. **Book cover image (Person 2):** no database column (the schema cannot change). The cover is stored as `uploads/books/<isbn>.<jpg|png|webp>`. Responses carry `coverUrl` (`"/uploads/books/<isbn>.<ext>"` or `null`) in every book response (catalog list/search, book details, cart items, and order items). Upload via multipart `POST` (key `cover`, max 2 MB; keep the existing cover when omitted on edit). The backend validates `^\d{13}$` before building the path and checks the real MIME type; the ISBN is read-only on edit.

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
| Card number (checkout) | Person 3 | Client checks 16 digits only (grouped `4-4-4-4` for display, never persisted); **server performs Luhn/card validation** |
| Expiry (checkout) | Person 3 | Client checks 4 digits only (`MM/YY`, never persisted); **server validates month range and non-past date** |
| Customers search | Person 4 | Optional, trimmed, max 100 chars, `[A-Za-z0-9 .,:;'"!?&()\-/#+@_]` |
| Sales report dates | Person 4 | Valid `YYYY-MM-DD` start and end dates, `endDate >= startDate` |
| Top books report category | Person 4 | Must match allowed category list |
