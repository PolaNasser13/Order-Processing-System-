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
6. **Book cover image (Person 2):** add a nullable cover column/path for books, accept an optional `cover` file upload via `multipart/form-data` (`FormData`) on create/update (JPEG/PNG/WebP, max 2 MB; keep the existing cover when omitted on edit), and return `coverUrl` (`string | null`) in every book response (catalog list/search, book details, cart items, and order items).
