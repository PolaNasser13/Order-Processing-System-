# Integration Report — AlexBook (OrderProcessingSystem)

Branch: `fix/integration`
Backup tag: `backup-before-integration` (commit `7176853`)
Database backup: `database/backup_before_integration.sql` (gitignored, 41,256 bytes)
Running notes: `NOTES_integration.txt` (gitignored)

## 1. Overall Project Status

Person 1 (authentication, registration, admin approval workflow, profile management), Person 2 (books catalog, cover uploads, publishers, publisher replenishment orders), and Person 3 (shopping cart, transactional checkout, customer order history) are repaired, integrated, and verified end to end over live Apache + PHP 8.2 + MariaDB 10.4 and through the Vite dev proxy on port 5173.

What works end to end:
- Client signup, sign-in, session persistence (`me.php`), profile view/update with JPEG/PNG/WebP uploads, password change, and logout (which clears the Client cart).
- First Admin bootstrap (`first_admin_created` lock under `FOR UPDATE`), subsequent Admin registration requests (`Pending`), Admin list/approve/reject with decision notes, self-review block, applicant status lookup, and reapply for rejected requests.
- Catalog search with all 7 filters (`isbn` prefix, `title`, `author`, `publisher`, `category`, `publicationYear`, `price`) with escaped LIKE wildcards, book detail lookup, create/update with multi-author deduplication, cover image upload/replacement/deletion, `originalStockQuantity` stale-form protection, publishers CRUD, and publisher order listing/confirmation with single-shot trigger stock increase.
- Cart view/add/update/remove with atomic `FOR UPDATE` stock checks, integer-cents money math, checkout with Luhn (13–19 digit) and expiry validation (card variables immediately unset and never stored or logged), strict deadlock-free lock ordering (`Carts` -> `Cart_Items` by `ISBN ASC` -> `Books` by `ISBN ASC`), 1-retry on MySQL error `1213`, atomic rollback on failure, historical `UnitPrice` snapshot, batched order-item lookup (`my-orders.php`), and strict per-user isolation.
- Database resets (`database\reset_empty.bat`, `database\reset_demo.bat`), 12 InnoDB tables, 5 triggers, and deterministic demo seeds (`01_users.sql`, `02_catalog.sql`, `03_orders.sql`).

What does not work / is blocked by Person 4:
- Person 4 (admin customer/order browser and 5 analytical reports) has not started. Its backend files (`backend/queries/adminOrders.php`, `backend/queries/reports.php`, `backend/api/admin/**`, `backend/api/reports/**`) and frontend (`frontend/src/admin/**`) were left untouched. `frontend/src/admin/api.js` still has `useMocks = true` and still imports `frontend/src/catalog/mocks.js` (so `catalog/mocks.js` was intentionally kept).

## 2. Test Results

Full automated suite (`tests/php/run_all.php`) was executed cleanly 3 consecutive times, each preceded by `database\reset_demo.bat`:
- Clean Run 1: `5171` assertions, `5171` passed, `0` failed, runtime `69.08s`, exit code `0`.
- Clean Run 2: `5171` assertions, `5171` passed, `0` failed, runtime `65.83s`, exit code `0`.
- Clean Run 3: `5171` assertions, `5171` passed, `0` failed, runtime `67.39s`, exit code `0`.

Totals per group (identical across all 3 clean runs):

| Group | Pass | Fail |
| :--- | ---: | ---: |
| INIT | 10 | 0 |
| G1 Infrastructure | 473 | 0 |
| G2 Authorization matrix | 406 | 0 |
| G3 Sessions and cookies | 45 | 0 |
| G4 Registration | 445 | 0 |
| G5 Login | 77 | 0 |
| G6 Admin approval workflow | 223 | 0 |
| G7 Profile | 87 | 0 |
| G8 Catalog search | 118 | 0 |
| G9 Book management | 93 | 0 |
| G10 Publishers and publisher orders | 91 | 0 |
| G11 Cart | 146 | 0 |
| G12 Checkout | 975 | 0 |
| G13 Concurrency on stock | 1635 | 0 |
| G14 My orders | 61 | 0 |
| G15 Logout and cart | 33 | 0 |
| G16 Security | 116 | 0 |
| G17 End-to-end flows | 76 | 0 |
| G18 Frontend and proxy smoke | 14 | 0 |
| G19 Static checks | 47 | 0 |
| **TOTAL** | **5171** | **0** |

Additional verification commands:
- `tests/php/validation_test.php`: `93` total, `93` passed, `0` failed, exit code `0`.
- `database/tests/triggers.sql` (inside rolled-back transaction with `mysql --force`): all assertions `PASS`, all 3 expected `ERROR 1644 (45000)` rejections fired (`Stock quantity cannot be negative`, `Reviewer must be an Admin` on insert and update), 0 leftover rows.
- `tests/p3_checks.sql`: returned consistent seeded rows, `negative_stock_books = 0`.
- `php -l` across all `.php` files under `backend/` and `tests/`: 0 syntax errors.
- Frontend `npm run lint` (`oxlint`): `0` warnings, `0` errors on `73` files.
- Frontend `npm run build` (`vite build`): exit code `0` (`dist/index.html`, `dist/assets/index-DX5fwgyo.css` 292.89 kB, `dist/assets/index-mbXPka-8.js` 404.98 kB).

Skipped items:
- `G17 Flow 4 admin customer browser`: SKIPPED because Person 4 endpoints and UI are not implemented.
- `G17 Flow 5 reports`: SKIPPED because Person 4 endpoints and `reports_expected.sql` are not implemented.

Note on initial Run 1 before fixes: the very first run reported 5,146 passed / 18 failed. Two failures were real backend contract bugs (`request-status.php` and `reapply.php` returned 403 instead of 400 on empty `{}` body); the remaining 16 failures came from 7 test-expectation bugs listed at the end of this report. All were fixed before the 3 clean passing runs above.

## 3. Problems Found and Fixed

| ID | Severity | Description | Owner | Status | File(s) Fixed |
| :--- | :--- | :--- | :--- | :--- | :--- |
| P01 | Critical | `users.php` had pasted AI Markdown from line 267 to 1134 causing fatal parse error on every auth/profile request. | Person 1 | Fixed | `backend/queries/users.php` |
| P02 | Critical | 16 shared core helpers (`validation.php`, `upload.php`, `abort`, `requestInput`, `toInt`, `toCents`, `fromCents`, `currentUserId`, `currentRole`, `loginSession`, `logoutSession`, etc.) did not exist. | Shared core | Fixed | `backend/core/http.php`, `backend/core/auth.php`, `backend/core/bootstrap.php`, `backend/core/validation.php`, `backend/core/upload.php` |
| P03 | Critical | Person 1 endpoints referenced undefined `$pdo` and passed `$pdo` into query functions. | Person 1 | Fixed | `backend/queries/users.php`, `backend/api/auth/*.php`, `backend/api/profile/*.php`, `backend/api/admin-requests/*.php` |
| P04 | High | `reapply.php` was committed in wrong nested path `backend/api/auth/backend/api/auth/reapply.php` causing 404. | Person 1 | Fixed | `backend/api/auth/reapply.php` (created), `backend/api/auth/backend/api/auth/reapply.php` (deleted) |
| P05 | High | `register.php` did not check existing Users or emails on later Admin requests (only `findAdminRequestByUsername`). | Person 1 | Fixed | `backend/queries/users.php`, `backend/api/auth/register.php` |
| P06 | High | `decideAdminRequest` had impossible self-approval check (`$createdUserId === $reviewerId` after insert) and lacked 1062 handling. | Person 1 | Fixed | `backend/queries/users.php` |
| P07 | High | `reapplyAdminRequest` did not lock the row or re-check username/email conflicts. | Person 1 | Fixed | `backend/queries/users.php` |
| P08 | High | `bootstrap.php` lacked strict session cookie params, `use_strict_mode`, error-to-exception handler, transaction rollback, and 409/4xx exception mapping. | Shared core | Fixed | `backend/core/bootstrap.php`, `backend/config/database.php` |
| P09 | High | `01_users.sql` used a bcrypt hash that did not match `Password@123`, implicit IDs, and an orphan `approved_adm` request. | Person 1 / DB | Fixed | `database/seeds/01_users.sql` |
| P10 | Medium | `login.php`, `request-status.php`, `reapply.php` used a 59-char invalid bcrypt dummy hash instead of a real 60-char hash. | Person 1 | Fixed | `backend/queries/users.php`, `backend/api/auth/login.php`, `backend/api/auth/request-status.php`, `backend/api/auth/reapply.php` |
| P11 | Medium | `request-status.php` and `reapply.php` returned 403 instead of 400 on empty `{}` body (found in Run 1). | Person 1 | Fixed | `backend/api/auth/request-status.php`, `backend/api/auth/reapply.php` |
| P12 | Medium | `logout.php` used `clearCartForUser` which called `getCartId` (creating cart / throwing on stale user). | Person 1 / Person 3 | Fixed | `backend/queries/cart.php`, `backend/api/auth/logout.php` |
| P13 | Medium | `shared/api.js` fired `session-expired` on anonymous 401; `Session.jsx` had no `ready` flag and swallowed errors; `RequireRole.jsx` redirected prematurely. | Shared / Person 1 FE | Fixed | `frontend/src/shared/api.js`, `frontend/src/shared/Session.jsx`, `frontend/src/shared/RequireRole.jsx` |
| P14 | Medium | `backend/api/ping.php` ran raw SQL inside `backend/api/`. | Shared core | Fixed | `backend/queries/system.php`, `backend/api/ping.php` |
| P15 | Medium | `uploads/users/` and `uploads/books/` lacked `.htaccess` blocking directory listing and PHP execution. | Shared core | Fixed | `uploads/users/.htaccess`, `uploads/books/.htaccess`, `.gitignore` |
| P16 | Medium | `bookInput.php` lived inside `backend/api/books/`, used ad hoc regexes/`(int)` casts, did not validate via `finfo`+`getimagesize`, and stored `uploads/books/` prefix. | Person 2 | Fixed | `backend/queries/bookInput.php` (moved from `backend/api/books/bookInput.php`), `backend/api/books/create.php`, `backend/api/books/update.php` |
| P17 | Medium | Cover URL was built inconsistently (`'/' . coverImage` in Person 2, `'/uploads/' . CoverImage` in Person 3) with no existence check or mtime cache busting. | Person 2 / Person 3 | Fixed | `backend/core/upload.php`, `backend/queries/books.php`, `backend/api/cart/view.php`, `backend/api/orders/my-orders.php` |
| P18 | Medium | `books/search.php` and `books/detail.php` did not validate query params; `searchBooks` did not escape LIKE wildcards and sorted only by `Title`. | Person 2 | Fixed | `backend/api/books/search.php`, `backend/api/books/detail.php`, `backend/queries/books.php`, `backend/core/validation.php`, `frontend/src/shared/validation.js` |
| P19 | Medium | `books/create.php` returned 400 on duplicate ISBN and leaked uploaded cover on DB failure; `update.php` did not delete old cover or guard `StockQuantity` with `originalStockQuantity`. | Person 2 | Fixed | `backend/api/books/create.php`, `backend/api/books/update.php`, `backend/queries/books.php`, `backend/queries/bookInput.php`, `frontend/src/catalog/BookForm.jsx`, `frontend/src/catalog/bookFormRules.js` |
| P20 | Medium | `publishers/save.php` cast invalid `publisherId` to `0` (inserting instead of 400); `publisher-orders/list.php` ignored invalid `status`; `confirm.php` did not separate 404 vs 409. | Person 2 | Fixed | `backend/api/publishers/save.php`, `backend/queries/publishers.php`, `backend/api/publisher-orders/list.php`, `backend/api/publisher-orders/confirm.php`, `backend/queries/publisherOrders.php` |
| P21 | High | `cart/add.php` and `cart/update.php` were non-atomic (race over stock); `checkout.php` locked by `Title` without locking `Carts`/`Cart_Items`, had `$pdo`, float math, no 1213 retry, and duplicated validation. | Person 3 | Fixed | `backend/queries/cart.php`, `backend/queries/orders.php`, `backend/api/cart/*.php`, `backend/api/orders/checkout.php` |
| P22 | Medium | `orders/my-orders.php` had N+1 item query, float math, manual cover concatenation, and no deleted-user check. | Person 3 | Fixed | `backend/api/orders/my-orders.php`, `backend/queries/orders.php` |
| P23 | Low | Frontend `validation.js` restricted cards to 16 digits only; `Checkout.jsx` `maxLength` was 19; `Profile.jsx` and `Checkout.jsx` passed unused role arg; `Cart.jsx` delayed remove by 200 ms. | Frontend | Fixed | `frontend/src/shared/validation.js`, `frontend/src/shopping/Checkout.jsx`, `frontend/src/auth/Profile.jsx`, `frontend/src/shopping/Cart.jsx` |
| P24 | Low | Dead mock files (`auth/mocks.js`, `shopping/mocks.js`), leftover `useMocks` code in `catalog/api.js`, unused `fetch-space-assets.mjs`, 4 empty `galaxy*.js` files, unused `clumpNoise` export, unused `chevron` icon, unused `flash` return. | Frontend | Fixed | Listed in Section 4 |
| P25 | Medium | `my-orders.php` only checked `role !== 'Client'` as 401 (now separates deleted user 401 vs role change 403). | Person 3 | Fixed | `backend/api/orders/my-orders.php` |
| P26 | Low | Known trigger gap: `trg_books_create_replenishment` checks `OLD.StockQuantity > OLD.Threshold AND NEW.StockQuantity < NEW.Threshold`, so stock dropping from equal-to-threshold to below creates no order. | Database schema | Not fixed (by spec) | `database/OrderProcessingSystem_Schema.sql` (unchanged) |

## 4. Per-Person File Inventory (a/b/c/d)

### Shared Core and Repository Config

1. `.gitattributes` (created)
   - a. Path/action: `.gitattributes` — created.
   - b. Before: File did not exist, causing mixed CRLF/LF warnings across Windows and Git.
   - c. Changed: Added `* text=auto eol=lf`.
   - d. Why/proof: Enforce consistent LF line endings (Phase 1 C7); verified by Git diff cleanliness.

2. `.gitignore` (changed)
   - a. Path/action: `.gitignore` — changed.
   - b. Before: Ignored `uploads/users/*` and `uploads/books/*` without un-ignoring `.htaccess`; did not ignore `database/backup_before_integration.sql` or `NOTES_integration.txt`.
   - c. Changed: Added `!uploads/users/.htaccess`, `!uploads/books/.htaccess`, `database/backup_before_integration.sql`, and `NOTES_integration.txt`.
   - d. Why/proof: Keep upload security files tracked while keeping DB backup and working notes out of commits (Phase 0 B2, Phase 1 C7).

3. `backend/config/database.php` (changed)
   - a. Path/action: `backend/config/database.php` — changed.
   - b. Before: PDO options lacked `MYSQL_ATTR_INIT_COMMAND`, leaving MariaDB SQL mode at default.
   - c. Changed: Added `PDO::MYSQL_ATTR_INIT_COMMAND => "SET sql_mode='STRICT_ALL_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,NO_ENGINE_SUBSTITUTION'"`.
   - d. Why/proof: Prevent silent truncation and invalid dates (Phase 1 C2); exercised by G1–G19.

4. `backend/core/http.php` (changed)
   - a. Path/action: `backend/core/http.php` — changed.
   - b. Before: `ok()` and `fail()` sent `[]` instead of `{}`; lacked `JSON_UNESCAPED_UNICODE`, `abort()`, `requestInput()`, `toInt()`, `toCents()`, `fromCents()`; `jsonInput()` returned `[]` on malformed or scalar JSON; `requireMethod()` accessed `$_SERVER['REQUEST_METHOD']` directly.
   - c. Changed: Defaulted `ok($data = null)` to convert `null` to `new stdClass()` while keeping real lists `[]`; changed `fail()` data to `new stdClass()`; added `JSON_UNESCAPED_UNICODE`; added `abort()`, `requestInput()`, `toInt()`, `toCents()`, `fromCents()`; made `jsonInput()` abort 400 on invalid or non-array JSON; used `$_SERVER['REQUEST_METHOD'] ?? ''`.
   - d. Why/proof: Shared JSON envelope, strict input parsing, and integer-cents helpers (Phase 1 C1); proved by `validation_test.php`, G1, G11, G12, G14.

5. `backend/core/auth.php` (changed)
   - a. Path/action: `backend/core/auth.php` — changed.
   - b. Before: Missing `currentUserId()`, `currentRole()`, `loginSession()`, `logoutSession()`; `requireClient()`/`requireAdmin()` read `$_SESSION['role']` without null fallback.
   - c. Changed: Added `currentUserId()` (int, 0 if none), `currentRole()` (`$_SESSION['role'] ?? ''`), `loginSession($userId, $role)` (`session_regenerate_id(true)`), and `logoutSession()` (clears `$_SESSION`, expires cookie with matching params, calls `session_destroy()`); updated `requireLogin`/`requireClient`/`requireAdmin` to call them.
   - d. Why/proof: Session fixation protection and safe logout (Phase 1 C3); proved by G2, G3, G15.

6. `backend/core/bootstrap.php` (changed)
   - a. Path/action: `backend/core/bootstrap.php` — changed.
   - b. Before: No timezone, no cookie hardening, no `use_strict_mode`, no warning/notice error handler, exception handler returned 500 without rolling back open transactions or mapping 45000/1062/1213/1205/4xx errors, and did not load `validation.php` or `upload.php`.
   - c. Changed: Set `Africa/Cairo`, JSON header, `require_once` for `validation.php` and `upload.php`, `set_error_handler` converting warnings/notices to `ErrorException`, `set_exception_handler` rolling back any open transaction and mapping SQLSTATE `45000` (with `$e->errorInfo[2]`), `1062`, `1213`, `1205` to `409` and `RuntimeException` `400..499` to its code, plus `session.use_strict_mode=1` and `httponly/samesite=Lax/path=/` before `session_start()`.
   - d. Why/proof: Centralized security, error handling, and rollback safety (Phase 1 C2); proved by G1, G3, G12, G13, G16.

7. `backend/core/validation.php` (created)
   - a. Path/action: `backend/core/validation.php` — created.
   - b. Before: File did not exist; endpoints called 16 missing `clean*` helpers or duplicated regex checks.
   - c. Changed: Implemented `requireTextValue`, `cleanUsername`, `cleanPassword`, `cleanEmail`, `cleanName`, `cleanPhone`, `cleanAddress`, `cleanText` (normal and search mode including `%`), `cleanIsbn` (exact and prefix), `cleanYear` (min 1450), `cleanPrice` (cents-checked, `> 0`, `<= 99999.99`, max 2 decimals), `cleanInt`, `cleanEnum`, `cleanCategory`, `cleanDate`, `cleanDateRange`, `cleanCardNumber` (13–19 digits + Luhn), `cleanExpiry` (`MM/YY` valid through end of month), and `likeEscape`.
   - d. Why/proof: Single server-side validation authority rejecting non-string inputs without warnings (Phase 1 C4); proved by `validation_test.php`, G4, G8, G9, G11, G12.

8. `backend/core/upload.php` (created)
   - a. Path/action: `backend/core/upload.php` — created.
   - b. Before: File did not exist; image uploads used inconsistent, unsafe checks and paths.
   - c. Changed: Implemented `saveUploadedImage($file, $folder, $prefix)` (`finfo` + `getimagesize`, 2 MB cap, JPEG/PNG/WebP only, MIME-derived extension, sanitized prefix + random hex name, relative path return), `deleteFileQuietly($relativePath)` (blocks `..`, `\`, `\0`, enforces `uploads/` root prefix), and `bookCoverUrl($path)` (returns `null` if empty/missing, else `'/uploads/' . $path . '?v=' . filemtime($full)`).
   - d. Why/proof: Secure uploads and unified cover URL contract (Phase 1 C5); proved by G7, G8, G9, G16, G18.

9. `backend/queries/system.php` (created)
   - a. Path/action: `backend/queries/system.php` — created.
   - b. Before: `SELECT 1` lived directly inside `backend/api/ping.php`.
   - c. Changed: Created `dbPing()` calling `db()->query('SELECT 1')` and returning `['status' => 'alive']`.
   - d. Why/proof: Keep all SQL out of `backend/api/` (Phase 1 C6); proved by G1, G19.

10. `backend/api/ping.php` (changed)
    - a. Path/action: `backend/api/ping.php` — changed.
    - b. Before: Executed `db()->query('SELECT 1')` directly.
    - c. Changed: Requires `backend/queries/system.php` and returns `ok(dbPing())`.
    - d. Why/proof: Enforce no-SQL-in-API rule (Phase 1 C6); proved by G1, G19.

11. `uploads/books/.htaccess` (created)
    - a. Path/action: `uploads/books/.htaccess` — created.
    - b. Before: Directory had no `.htaccess` restriction.
    - c. Changed: Added `Options -Indexes -ExecCGI` and `<FilesMatch "\.(php|php[0-9]|phtml|phar)$"> Require all denied </FilesMatch>`.
    - d. Why/proof: Block directory listing and script execution for uploaded book covers (Phase 1 C7); proved by G16.

12. `uploads/users/.htaccess` (created)
    - a. Path/action: `uploads/users/.htaccess` — created.
    - b. Before: Directory had no `.htaccess` restriction.
    - c. Changed: Added identical `Options -Indexes -ExecCGI` and PHP extension denial block.
    - d. Why/proof: Block directory listing and script execution for uploaded avatars (Phase 1 C7); proved by G16.

### Person 1 (Auth, Users, Profile, Admin Requests)

13. `backend/queries/users.php` (changed — full rewrite)
    - a. Path/action: `backend/queries/users.php` — changed (rewritten cleanly).
    - b. Before: Contained pasted AI Markdown from line 267 to line 1134 causing fatal parse error; passed `PDO $pdo` into every function with PHP type hints/return types; `decideAdminRequest` checked `$createdUserId === $reviewerId` (impossible after insert) and lacked 1062 mapping; `reapplyAdminRequest` did not lock row or check conflicts.
    - c. Changed: Removed lines 267–1134 and rewrote using `db()`, plain functions, no type hints, and no `$pdo`. Added `dummyPasswordHash()` (real 60-char bcrypt) and `adminRequestConflict()`. Fixed `createFirstAdminIfOpen()` (returns `0` when closed, rolls back on error), `decideAdminRequest()` (locks `FOR UPDATE`, compares requester username vs reviewer username before insert -> 403, maps 1062 -> 409), `reapplyAdminRequest()` (locks `FOR UPDATE`, checks `Rejected` -> 409, checks `adminRequestConflict` -> 409), and `updateUserProfile()` (single transaction covering fields, optional `passwordHash`, and optional `profileImage`).
    - d. Why/proof: Eliminate fatal parse error, race conditions, self-approval defect, and `$pdo` usage (Phase 2 D1); proved by G4, G5, G6, G7, G19.

14. `backend/api/auth/login.php` (changed)
    - a. Path/action: `backend/api/auth/login.php` — changed.
    - b. Before: Called `findUserByUsername($pdo, $username)` with undefined `$pdo`, used a 59-char dummy hash, and returned 400 on malformed/empty username/password strings.
    - c. Changed: Removed `$pdo`; validates `accountType` with `cleanEnum` (400 if missing/bad), checks `is_string` for username/password, maps string `cleanUsername`/`cleanPassword` failures to generic 403 `'Invalid username, password or account type'` after running `password_verify` against `dummyPasswordHash()`.
    - d. Why/proof: Fix undefined `$pdo`, timing-safe dummy verify, and prevent login rule/account enumeration (Phase 2 D2); proved by G1, G2, G3, G5.

15. `backend/api/auth/logout.php` (changed)
    - a. Path/action: `backend/api/auth/logout.php` — changed.
    - b. Before: Used `file_exists`/`function_exists` guards and checked `$userId !== null` (incompatible with new `currentUserId()` returning `0`).
    - c. Changed: Requires `queries/cart.php` directly, clears cart only when `currentUserId() > 0 && currentRole() === 'Client'`, calls `logoutSession()`, returns `ok(null, 'Signed out.')`.
    - d. Why/proof: Match new `auth.php` contract and clean empty-object response (Phase 2 D2); proved by G3, G15.

16. `backend/api/auth/me.php` (changed)
    - a. Path/action: `backend/api/auth/me.php` — changed.
    - b. Before: Passed undefined `$pdo` to `findUserById($pdo, $userId)`.
    - c. Changed: Calls `findUserById($userId)`, calls `logoutSession()` + 401 if row missing, returns login shape.
    - d. Why/proof: Fix undefined `$pdo` and stale deleted-user session handling (Phase 2 D2); proved by G2, G3.

17. `backend/api/auth/register.php` (changed)
    - a. Path/action: `backend/api/auth/register.php` — changed.
    - b. Before: Passed undefined `$pdo`; for later Admin requests checked only `findAdminRequestByUsername`, missing email duplicates and existing `Users` rows.
    - c. Changed: Removed `$pdo`; checks `createFirstAdminIfOpen($data) > 0`; for later Admins checks `adminRequestConflict($username, $email)` (409) and maps 1062 to 409.
    - d. Why/proof: Fix undefined `$pdo` and block duplicate username/email across Users and all requests (Phase 2 D2); proved by G4, G6.

18. `backend/api/auth/request-status.php` (changed)
    - a. Path/action: `backend/api/auth/request-status.php` — changed.
    - b. Before: Passed undefined `$pdo` and used a 59-char dummy hash; initial rewrite also caught validation errors and returned 403 on `{}`.
    - c. Changed: Removed `$pdo`, calls `cleanUsername`/`cleanPassword` directly (400 on empty/malformed, 403 on wrong credentials), verifies against `dummyPasswordHash()` when missing.
    - d. Why/proof: Fix undefined `$pdo` and G1/G2 empty-body contract (Phase 2 D2, Phase 5); proved by G1, G2, G6.

19. `backend/api/auth/backend/api/auth/reapply.php` (deleted — moved)
    - a. Path/action: `backend/api/auth/backend/api/auth/reapply.php` — deleted (moved to `backend/api/auth/reapply.php`).
    - b. Before: Committed inside a duplicated nested path, causing `/api/auth/reapply.php` to 404 and breaking its relative `require_once` path.
    - c. Changed: Deleted nested directory tree after creating the endpoint at the correct path.
    - d. Why/proof: Restore working route (Phase 2 D2); proved by G1, G2, G6.

20. `backend/api/auth/reapply.php` (created — moved)
    - a. Path/action: `backend/api/auth/reapply.php` — created (moved from wrong nested path).
    - b. Before: Missing at `/api/auth/reapply.php`.
    - c. Changed: Requires `../../core/bootstrap.php` and `../../queries/users.php`, validates with `cleanUsername`/`cleanPassword` (400 on empty/malformed, 403 on wrong credentials), verifies hash with `dummyPasswordHash()`, and delegates locked status/conflict checks to `reapplyAdminRequest()`.
    - d. Why/proof: Fix 404 route and race-condition conflict checks (Phase 2 D2, Phase 5); proved by G1, G2, G6.

21. `backend/api/profile/view.php` (changed)
    - a. Path/action: `backend/api/profile/view.php` — changed.
    - b. Before: Passed undefined `$pdo` to `findUserById($pdo, $userId)`.
    - c. Changed: Removed `$pdo` and calls `findUserById($userId)`.
    - d. Why/proof: Fix undefined `$pdo` (Phase 2 D2); proved by G2, G7.

22. `backend/api/profile/update.php` (changed)
    - a. Path/action: `backend/api/profile/update.php` — changed.
    - b. Before: Used undefined `$pdo`, started transactions inside the endpoint, cast password via `(string)`, and wrapped `deleteFileQuietly` in `function_exists`.
    - c. Changed: Delegates transaction to `updateUserProfile()`, validates optional non-empty password without string cast, deletes new image on failure and old image only after commit, ignores client-supplied `userId`/`role`.
    - d. Why/proof: Remove `$pdo` and transactions from API layer, prevent orphan uploads and privilege escalation (Phase 2 D2); proved by G7, G16.

23. `backend/api/admin-requests/list.php` (changed)
    - a. Path/action: `backend/api/admin-requests/list.php` — changed.
    - b. Before: Passed undefined `$pdo` to `listPendingAdminRequests($pdo)`.
    - c. Changed: Calls `listPendingAdminRequests()`.
    - d. Why/proof: Fix undefined `$pdo` (Phase 2 D2); proved by G2, G6.

24. `backend/api/admin-requests/decide.php` (changed)
    - a. Path/action: `backend/api/admin-requests/decide.php` — changed.
    - b. Before: Passed undefined `$pdo`, defaulted `requestId` to `0`, cast `decisionNote` via `(string)`, duplicated 1062 catch.
    - c. Changed: Passes `null` default to `cleanInt(1..4294967295)`, validates `decisionNote` via `cleanText` directly (optional max 200), calls `decideAdminRequest($requestId, $adminId, $decision, $note)`.
    - d. Why/proof: Fix undefined `$pdo`, reject non-string note, and keep 1062 mapping inside query layer (Phase 2 D2); proved by G2, G6.

### Person 2 (Books, Publishers, Publisher Orders)

25. `backend/api/books/bookInput.php` (deleted — moved)
    - a. Path/action: `backend/api/books/bookInput.php` — deleted (moved to `backend/queries/bookInput.php`).
    - b. Before: Helper file lived inside `backend/api/books/`, contained comments, ad hoc regexes, loose `(int)` casts, manual `mime_content_type` check without `getimagesize`, and prefixed paths with `uploads/books/`.
    - c. Changed: Deleted after moving rewritten version to `backend/queries/bookInput.php`.
    - d. Why/proof: Separate query/helper code from endpoint folder (Phase 3 E2); proved by G9, G19.

26. `backend/queries/bookInput.php` (created — moved)
    - a. Path/action: `backend/queries/bookInput.php` — created (moved from `backend/api/books/bookInput.php`).
    - b. Before: Did not exist in `backend/queries/`.
    - c. Changed: Rewrote `readBook()`, `readAuthors()`, and `saveCover($isbn)` using `requestInput()`, `clean*` helpers, optional `originalStockQuantity`, case-insensitive author deduplication, and `saveUploadedImage($_FILES['cover'], 'books', $isbn)` with no comments.
    - d. Why/proof: Unified validation, cover path contract, and stale-stock guard (Phase 3 E1, E2, E4, E5); proved by G9.

27. `backend/queries/books.php` (changed)
    - a. Path/action: `backend/queries/books.php` — changed.
    - b. Before: Built `coverUrl` via `'/' . $row['coverImage']`; did not escape LIKE wildcards; sorted only by `b.Title`; `createBook`/`updateBook` lacked try/catch rollback; no `getBookCoverPath()`; no `originalStockQuantity` check; had a comment on line 109.
    - c. Changed: Uses `bookCoverUrl()`, `likeEscape()` (prefix match on ISBN, substring match on title/author/publisher), `ORDER BY b.Title, b.ISBN`, added `getBookCoverPath()`, added try/catch rollback+rethrow in `createBook`/`updateBook`, omitted `StockQuantity` from `UPDATE` when `originalStockQuantity === stockQuantity`, removed comment.
    - d. Why/proof: Unified cover URL, literal `%`/`_` search, deterministic sort, atomic writes, and stale-form stock hardening (Phase 3 E1, E3, E4, E5); proved by G8, G9.

28. `backend/api/books/create.php` (changed)
    - a. Path/action: `backend/api/books/create.php` — changed.
    - b. Before: Required `./bookInput.php`, returned 400 on duplicate ISBN and missing publisher, passed no ISBN to `saveCover()`, and leaked uploaded cover on DB error.
    - c. Changed: Requires `../../queries/bookInput.php`, returns 409 on duplicate ISBN, 404 on missing publisher, passes `$book['isbn']` to `saveCover()`, and calls `deleteFileQuietly($book['cover'])` in catch block before rethrowing.
    - d. Why/proof: Accurate status codes and no orphan uploads (Phase 3 E1, E2, E4); proved by G9.

29. `backend/api/books/update.php` (changed)
    - a. Path/action: `backend/api/books/update.php` — changed.
    - b. Before: Required `./bookInput.php`, returned 400 on missing publisher, did not remove old cover on replace or new cover on failure.
    - c. Changed: Requires `../../queries/bookInput.php`, returns 404 on missing publisher, reads `$oldCover = getBookCoverPath($book['isbn'])`, deletes new cover on failure and old cover after DB commit when replaced.
    - d. Why/proof: Clean cover lifecycle and accurate 404 (Phase 3 E1, E2, E4, E5); proved by G9.

30. `backend/api/books/detail.php` (changed)
    - a. Path/action: `backend/api/books/detail.php` — changed.
    - b. Before: Passed unvalidated `$_GET['isbn'] ?? ''` straight to `getBook()`.
    - c. Changed: Validates with `cleanIsbn($_GET['isbn'] ?? '', true, true)` (400 on invalid format).
    - d. Why/proof: Strict ISBN validation (Phase 3 E3); proved by G8.

31. `backend/api/books/search.php` (changed)
    - a. Path/action: `backend/api/books/search.php` — changed.
    - b. Before: Passed raw `$_GET` straight to `searchBooks()`.
    - c. Changed: Validates `isbn` (prefix), `title`/`author`/`publisher` (search mode, max 100), `category`, `publicationYear`, and `price` via `clean*` helpers.
    - d. Why/proof: Reject invalid search filters with 400 (Phase 3 E3); proved by G8.

32. `backend/queries/publishers.php` (changed)
    - a. Path/action: `backend/queries/publishers.php` — changed.
    - b. Before: Did not cast `publisherId` explicitly to `int`.
    - c. Changed: Casts `publisherId` to `(int)` in `getPublishers()` and `getPublisher()`.
    - d. Why/proof: Consistent JSON integer IDs (Phase 3 E6); proved by G10.

33. `backend/api/publishers/save.php` (changed)
    - a. Path/action: `backend/api/publishers/save.php` — changed.
    - b. Before: Used `jsonInput()`, loose `(int)` cast on `publisherId` (silently turning invalid IDs into inserts), and ad hoc regexes.
    - c. Changed: Uses `requestInput()`; `null`/omitted `publisherId` inserts, anything else requires `cleanInt(1..4294967295)` (400 on invalid, 404 if missing); validates name, address, phone with `clean*`.
    - d. Why/proof: Stop invalid IDs creating rows and centralize validation (Phase 3 E6); proved by G10.

34. `backend/queries/publisherOrders.php` (changed)
    - a. Path/action: `backend/queries/publisherOrders.php` — changed.
    - b. Before: `confirmPublisherOrder()` returned `null` for both nonexistent and already-confirmed orders; had a comment on line 33.
    - c. Changed: Checks `getPublisherOrder()` when `rowCount() === 0` and aborts `404` if missing or `409` if already confirmed; removed comment.
    - d. Why/proof: Exact 404 vs 409 semantics under concurrent confirms (Phase 3 E6); proved by G10.

35. `backend/api/publisher-orders/list.php` (changed)
    - a. Path/action: `backend/api/publisher-orders/list.php` — changed.
    - b. Before: Silently returned all orders when `status` query value was invalid.
    - c. Changed: Validates non-empty `status` via `cleanEnum($rawStatus, ['Pending', 'Confirmed'], 'Status')`.
    - d. Why/proof: Return 400 on invalid status filter (Phase 3 E6); proved by G10.

36. `backend/api/publisher-orders/confirm.php` (changed)
    - a. Path/action: `backend/api/publisher-orders/confirm.php` — changed.
    - b. Before: Cast `publisherOrderId` with `(int)` and always returned 400 when `confirmPublisherOrder()` returned `null`.
    - c. Changed: Uses `requestInput()` and `cleanInt(1..4294967295)`, returning `ok(confirmPublisherOrder($publisherOrderId), 'Order confirmed')` so `404`/`409` propagate.
    - d. Why/proof: Strict ID validation and proper 404/409 responses (Phase 3 E6); proved by G10.

### Person 3 (Cart, Checkout, Orders)

37. `backend/queries/cart.php` (changed)
    - a. Path/action: `backend/queries/cart.php` — changed.
    - b. Before: `clearCartForUser()` called `getCartId()` (creating cart / failing on unknown users); no transactional `addCartItem`/`updateCartItem`; duplicated `parseCartInt()`.
    - c. Changed: Rewrote `clearCartForUser()` as a single `DELETE Cart_Items FROM Cart_Items JOIN Carts ON Carts.CartID = Cart_Items.CartID WHERE Carts.UserID = ?`; replaced `parseCartInt()` with `toInt()`; added `lockCartRow()`, `getCartLinesByIsbn()` (`ORDER BY ISBN ASC FOR UPDATE`), `getCartQuantityForUpdate()`, `addCartItem()` (`Carts` -> `Books` -> `Cart_Items` + `ON DUPLICATE KEY UPDATE`), and `updateCartItem()`.
    - d. Why/proof: Safe logout cart clear and race-proof cart mutations (Phase 4 F2, F3); proved by G11, G15.

38. `backend/queries/orders.php` (changed)
    - a. Path/action: `backend/queries/orders.php` — changed.
    - b. Before: Checkout transaction lived inside `checkout.php` with `$pdo`, float math, Title-sorted locks, no `Carts`/`Cart_Items` lock, and no deadlock retry; `getClientOrderItems()` caused N+1 queries.
    - c. Changed: Added `placeOrder($userId)` locking `Carts` -> `Cart_Items` (`ISBN ASC FOR UPDATE`) -> `Books` (`ISBN ASC FOR UPDATE`), computing money in cents (`toCents`/`fromCents`), retrying once on MySQL `1213`, and rolling back on error; replaced `getClientOrderItems()` with batched `getItemsForOrders($orderIds)` using `IN (...)`.
    - d. Why/proof: Prevent deadlocks, double-checkout, float drift, and N+1 queries (Phase 4 F4, F5, F6); proved by G12, G13, G14.

39. `backend/api/cart/view.php` (changed)
    - a. Path/action: `backend/api/cart/view.php` — changed.
    - b. Before: Duplicated role/user checks, concatenated `'/uploads/' . $row['CoverImage']`, and used float math.
    - c. Changed: Uses `requireClient()` + `getCartId()`, `bookCoverUrl()`, and `toCents()`/`fromCents()`.
    - d. Why/proof: Unified cover URL and exact money math (Phase 4 F1, F4); proved by G11.

40. `backend/api/cart/add.php` (changed)
    - a. Path/action: `backend/api/cart/add.php` — changed.
    - b. Before: Duplicated role checks, ad hoc regex/`parseCartInt()`, and non-atomic check-then-write.
    - c. Changed: Uses `requestInput()`, `cleanIsbn()`, `cleanInt()`, and transactional `addCartItem()`.
    - d. Why/proof: Centralize validation and fix concurrent add race (Phase 4 F3); proved by G11.

41. `backend/api/cart/update.php` (changed)
    - a. Path/action: `backend/api/cart/update.php` — changed.
    - b. Before: Duplicated role checks, ad hoc regex/`parseCartInt()`, and non-atomic stock check.
    - c. Changed: Uses `requestInput()`, `cleanIsbn()`, `cleanInt()`, and transactional `updateCartItem()`.
    - d. Why/proof: Centralize validation and keep stock check atomic (Phase 4 F3); proved by G11.

42. `backend/api/cart/remove.php` (changed)
    - a. Path/action: `backend/api/cart/remove.php` — changed.
    - b. Before: Duplicated role checks and ad hoc ISBN regex.
    - c. Changed: Uses `requestInput()`, `cleanIsbn()`, and `deleteCartItem(getCartId($userId), $isbn)`.
    - d. Why/proof: Centralize validation and simplify endpoint (Phase 4); proved by G11.

43. `backend/api/orders/checkout.php` (changed)
    - a. Path/action: `backend/api/orders/checkout.php` — changed.
    - b. Before: Contained local `cardNumberIsValid`/`expiryIsValid`, duplicated role checks, `$pdo = db()`, full SQL transaction, float math, and kept card variables in scope.
    - c. Changed: Uses `requestInput()`, `cleanCardNumber()`, `cleanExpiry()`, immediately runs `unset($cardNumber, $expiry)`, and returns `ok(placeOrder($userId))`.
    - d. Why/proof: Centralize card validation, discard card data immediately, and remove `$pdo`/tx from API layer (Phase 4 F4, F5); proved by G12, G13, G19.

44. `backend/api/orders/my-orders.php` (changed)
    - a. Path/action: `backend/api/orders/my-orders.php` — changed.
    - b. Before: Local `parseOrderId()`, no deleted-user check, manual `'/uploads/'` concatenation, float math, and N+1 `getClientOrderItems()` loop.
    - c. Changed: Checks `getCartUserRole($userId)` (`401` deleted user, `403` role changed), validates `orderId` via `cleanInt(1..4294967295)`, loads items via batched `getItemsForOrders()`, uses `bookCoverUrl()` and `toCents()`/`fromCents()`.
    - d. Why/proof: Unified helpers, exact cents, and remove N+1 query (Phase 4 F1, F4, F6); proved by G14.

### Database, Seeds, and Tests

45. `database/README.md` (created)
    - a. Path/action: `database/README.md` — created.
    - b. Before: File did not exist.
    - c. Changed: Documented dev password (`Password@123`), seeded user/request accounts, and `reset_empty.bat`/`reset_demo.bat`.
    - d. Why/proof: Phase 2 D4 documentation requirement.

46. `database/reset_empty.bat` (created)
    - a. Path/action: `database/reset_empty.bat` — created.
    - b. Before: File did not exist.
    - c. Changed: Drops/recreates `OrderProcessingSystem` and loads `OrderProcessingSystem_Schema.sql` with error checks and no comments.
    - d. Why/proof: Repeatable empty DB setup for first-admin tests (Phase 4 F9); proved by G6.

47. `database/reset_demo.bat` (created)
    - a. Path/action: `database/reset_demo.bat` — created.
    - b. Before: File did not exist.
    - c. Changed: Calls `reset_empty.bat` then loads every `.sql` file in `database\seeds\` in sorted order with no comments.
    - d. Why/proof: Repeatable demo DB setup (Phase 4 F9); proved across all 3 runs of `run_all.php`.

48. `database/seeds/01_users.sql` (changed)
    - a. Path/action: `database/seeds/01_users.sql` — changed.
    - b. Before: Had a comment line, wrong bcrypt hash not matching `Password@123`, implicit `UserID`s, and orphan `approved_adm` request row.
    - c. Changed: Replaced with verified `password_hash('Password@123', PASSWORD_DEFAULT)` hash, explicit `UserID` 1..10, `admin_two` matching its `Approved` request row (`ReviewedBy = 1`), and removed comment.
    - d. Why/proof: Working seeded sign-ins and valid request lineage (Phase 2 D4); proved by G5, G6.

49. `database/seeds/02_catalog.sql` (created)
    - a. Path/action: `database/seeds/02_catalog.sql` — created.
    - b. Before: File did not exist.
    - c. Changed: Seeded 5 publishers, 20 authors, 25 books (5 per category, 4 multi-author including 2 with 3 authors, stock boundary cases), 31 `Book_Authors` links, and 6 `Publisher_Orders` (3 Pending, 3 Confirmed, 2 for `9780132350884`), no comments.
    - d. Why/proof: Complete repeatable catalog covering all edge cases (Phase 4 F8); proved by G8, G10, G12.

50. `database/seeds/03_orders.sql` (created)
    - a. Path/action: `database/seeds/03_orders.sql` — created.
    - b. Before: File did not exist.
    - c. Changed: Seeded 30 orders (9 > 90 days, 21 within 90 days, order 25 at `23:30:00`), 36 order items (8 historical `UnitPrice` differences), all 8 clients active in last 90 days with exact 500.00 tie (clients 3 and 4), and >= 6 units sold per category in last 90 days, no comments.
    - d. Why/proof: Realistic history ready for reporting and `my-orders` tests (Phase 4 F8); proved by G14, `p3_checks.sql`.

51. `database/tests/triggers.sql` (created)
    - a. Path/action: `database/tests/triggers.sql` — created.
    - b. Before: File did not exist.
    - c. Changed: Plain SQL (no comments) testing all 5 triggers inside a `START TRANSACTION ... ROLLBACK` block, including the equal-to-below gap and the 3 expected `ERROR 1644 (45000)` rejections.
    - d. Why/proof: Verify database trigger behavior directly (Phase 3 E8).

52. `tests/php/validation_test.php` (created)
    - a. Path/action: `tests/php/validation_test.php` — created.
    - b. Before: File did not exist.
    - c. Changed: Plain CLI test script executing 93 boundary assertions across `validation.php` and `http.php` helpers.
    - d. Why/proof: Standalone verification of Phase 1 core helpers (Phase 1 C8); exited 0 with 93/93 PASS.

53. `tests/php/run_all.php` (created)
    - a. Path/action: `tests/php/run_all.php` — created.
    - b. Before: File did not exist.
    - c. Changed: Plain CLI test runner executing G1 to G19 (5,171 assertions), parallel `curl_multi` concurrency tests, pure-PHP PNG/JPEG/WebP/GIF upload fixtures, card dump/log leak scans, live Vite proxy smoke test, static checks, and generating `tests/RESULTS.md`.
    - d. Why/proof: End-to-end automated verification (Phase 5); 3 consecutive clean runs passed 5,171/5,171.

54. `tests/RESULTS.md` (created)
    - a. Path/action: `tests/RESULTS.md` — created (generated by `tests/php/run_all.php`).
    - b. Before: File did not exist.
    - c. Changed: Records per-group pass/fail counts, total 5,171, runtime, and the 2 skipped Person 4 flows.
    - d. Why/proof: Persisted proof of the last clean test run (Phase 5).

55. `tests/http/p1_auth.http` (created)
    - a. Path/action: `tests/http/p1_auth.http` — created.
    - b. Before: File did not exist.
    - c. Changed: REST Client collection for Person 1 endpoints with `###` separators only (no comments).
    - d. Why/proof: Manual replay coverage for Person 1 (Phase 5).

56. `tests/http/p2_catalog.http` (created)
    - a. Path/action: `tests/http/p2_catalog.http` — created.
    - b. Before: File did not exist.
    - c. Changed: REST Client collection for Person 2 endpoints with `###` separators only (no comments).
    - d. Why/proof: Manual replay coverage for Person 2 (Phase 5).

57. `tests/http/p3_cart_orders.http` (changed)
    - a. Path/action: `tests/http/p3_cart_orders.http` — changed.
    - b. Before: Contained extensive `#` comments and referenced obsolete unseeded ISBNs/cards.
    - c. Changed: Updated requests to use seeded accounts/ISBNs, Luhn-valid test card, `coverUrl` contract, and removed all comments leaving `###` separators only.
    - d. Why/proof: Rule A1 and Phase 4 F1 / Phase 5 sync.

58. `tests/p3_checks.sql` (changed)
    - a. Path/action: `tests/p3_checks.sql` — changed.
    - b. Before: Contained `--` comments and hardcoded old pre-seed order IDs.
    - c. Changed: Updated queries to inspect seeded state plus `negative_stock_books` invariant with no comments.
    - d. Why/proof: Rule A1 and Phase 4 F1 / Phase 5 SQL verification.

### Frontend and Documentation

59. `frontend/src/shared/api.js` (changed)
    - a. Path/action: `frontend/src/shared/api.js` — changed.
    - b. Before: Dispatched `session-expired` on every 401 including anonymous `/auth` visitors; thrown `Error` lacked HTTP `status`.
    - c. Changed: Guards `session-expired` dispatch on `window.sessionStorage.getItem('alexbook_user')` and attaches `err.status = res.status`.
    - d. Why/proof: Prevent anonymous redirect loop and let `Session.jsx` distinguish 401 errors (Phase 2 D5); verified by lint/build.

60. `frontend/src/shared/Session.jsx` (changed)
    - a. Path/action: `frontend/src/shared/Session.jsx` — changed.
    - b. Before: Had no `ready` flag and swallowed `me.php` errors with `.catch(() => {})`.
    - c. Changed: Added `ready` state (set `true` in `.finally()`), clears stored user only on `err?.status === 401`, keeps stored user on other errors, and exposes `ready` in context.
    - d. Why/proof: Prevent premature redirect before session validation completes (Phase 2 D5); verified by lint/build.

61. `frontend/src/shared/RequireRole.jsx` (changed)
    - a. Path/action: `frontend/src/shared/RequireRole.jsx` — changed.
    - b. Before: Redirected to `/auth` immediately while `me.php` was still loading.
    - c. Changed: Reads `ready` from `useSession()` and returns `null` until `ready` is `true`.
    - d. Why/proof: Prevent redirect flicker on reload (Phase 2 D5); verified by lint/build.

62. `frontend/src/shared/validation.js` (changed)
    - a. Path/action: `frontend/src/shared/validation.js` — changed.
    - b. Before: `LIMITS.cardDigits` was `16` (rejecting 13–15 and 17–19 digit cards); search regexes omitted `%`.
    - c. Changed: Added `cardDigitsMin: 13`, changed `cardDigits` to `19`, updated `validateCardNumber()` for 13–19 digits, and added `%` to `RE_SEARCH_ALLOWED` and `RE_SEARCH_FULL`.
    - d. Why/proof: Mirror backend card and search validation rules (Phase 1 C4, Phase 3 E3); proved by G8, G12, lint/build.

63. `frontend/src/auth/Profile.jsx` (changed)
    - a. Path/action: `frontend/src/auth/Profile.jsx` — changed.
    - b. Before: Passed unused `user?.role` argument to `getProfile()` and `updateProfile()`.
    - c. Changed: Removed the unused extra arguments from lines 73 and 167.
    - d. Why/proof: Match `frontend/src/auth/api.js` signatures (Phase 2 D5); verified by lint/build.

64. `frontend/src/auth/mocks.js` (deleted)
    - a. Path/action: `frontend/src/auth/mocks.js` — deleted.
    - b. Before: Unused mock file imported only by `frontend/src/shopping/mocks.js`.
    - c. Changed: Deleted after `git grep` confirmed zero active consumers.
    - d. Why/proof: Remove dead mock code (Phase 2 D5); verified by lint/build.

65. `frontend/src/catalog/api.js` (changed)
    - a. Path/action: `frontend/src/catalog/api.js` — changed.
    - b. Before: Imported `./mocks` and kept `useMocks = false`, mock branches in all 7 functions, and unused `unpackBookPayload()`.
    - c. Changed: Removed `useMocks`, all mock branches, mock imports, and `unpackBookPayload()` (kept `frontend/src/catalog/mocks.js` because Person 4 imports it).
    - d. Why/proof: Live catalog API module cleanup (Phase 3 E7); proved by G18 `useMocks` check.

66. `frontend/src/catalog/BookForm.jsx` (changed)
    - a. Path/action: `frontend/src/catalog/BookForm.jsx` — changed.
    - b. Before: Did not track `originalStockQuantity` when editing a book.
    - c. Changed: Added `originalStockQuantity` to `EMPTY` state and populated it from `book.stockQuantity` on edit load.
    - d. Why/proof: Send original stock so unchanged stock edits never overwrite concurrent sales (Phase 3 E5); proved by G9.

67. `frontend/src/catalog/bookFormRules.js` (changed)
    - a. Path/action: `frontend/src/catalog/bookFormRules.js` — changed.
    - b. Before: Did not check duplicate author names and did not append `originalStockQuantity` to payloads.
    - c. Changed: Added case-insensitive duplicate-author check in `validateAllBookFields()` and included `originalStockQuantity` in both JSON and `FormData` outputs of `buildBookPayload()` when set.
    - d. Why/proof: Prevent duplicate authors and enable backend stale-stock guard (Phase 3 E5, E7); verified by lint/build.

68. `frontend/src/shopping/Cart.jsx` (changed)
    - a. Path/action: `frontend/src/shopping/Cart.jsx` — changed.
    - b. Before: Delayed `removeCartItem()` inside a 200 ms `setTimeout` via `removeTimerRef` and `prefersReducedMotion`.
    - c. Changed: Made `removeItem` async and called `removeCartItem()` immediately; removed unused `useRef` and `prefersReducedMotion` imports.
    - d. Why/proof: Eliminate delayed/cancelled remove requests on quick navigation (Phase 4 F7); verified by lint/build.

69. `frontend/src/shopping/Checkout.jsx` (changed)
    - a. Path/action: `frontend/src/shopping/Checkout.jsx` — changed.
    - b. Before: Passed unused `'Client'` argument to `getProfile()`; card input `maxLength` was `19` (too short for formatted 19-digit cards).
    - c. Changed: Removed `'Client'` argument and changed `maxLength={19}` to `maxLength={23}`.
    - d. Why/proof: Match `auth/api.js` and 13–19 digit formatted card lengths (Phase 1 C4, Phase 2 D5); verified by lint/build.

70. `frontend/src/shopping/mocks.js` (deleted)
    - a. Path/action: `frontend/src/shopping/mocks.js` — deleted.
    - b. Before: Unused mock file (sole importer of `auth/mocks.js`).
    - c. Changed: Deleted after `git grep` confirmed nothing imports it.
    - d. Why/proof: Remove dead mock code (Phase 2 D5); verified by lint/build.

71. `frontend/scripts/fetch-space-assets.mjs` (deleted)
    - a. Path/action: `frontend/scripts/fetch-space-assets.mjs` — deleted.
    - b. Before: Unused helper script left in `frontend/scripts/`.
    - c. Changed: Deleted file (and removed empty `frontend/scripts/` directory).
    - d. Why/proof: Remove unused asset script (Phase 4 F7); verified by lint/build.

72. `frontend/src/shared/space/galaxyFallback.js` (deleted)
    - a. Path/action: `frontend/src/shared/space/galaxyFallback.js` — deleted.
    - b. Before: Empty 0-byte unused file.
    - c. Changed: Deleted.
    - d. Why/proof: Remove empty unused file (Phase 4 F7); verified by lint/build.

73. `frontend/src/shared/space/galaxyShaders.js` (deleted)
    - a. Path/action: `frontend/src/shared/space/galaxyShaders.js` — deleted.
    - b. Before: Empty 0-byte unused file.
    - c. Changed: Deleted.
    - d. Why/proof: Remove empty unused file (Phase 4 F7); verified by lint/build.

74. `frontend/src/shared/space/galaxyStars.js` (deleted)
    - a. Path/action: `frontend/src/shared/space/galaxyStars.js` — deleted.
    - b. Before: Empty 0-byte unused file.
    - c. Changed: Deleted.
    - d. Why/proof: Remove empty unused file (Phase 4 F7); verified by lint/build.

75. `frontend/src/shared/space/galaxyWebGL.js` (deleted)
    - a. Path/action: `frontend/src/shared/space/galaxyWebGL.js` — deleted.
    - b. Before: Empty 0-byte unused file.
    - c. Changed: Deleted.
    - d. Why/proof: Remove empty unused file (Phase 4 F7); verified by lint/build.

76. `frontend/src/shared/space/galaxyModel.js` (changed)
    - a. Path/action: `frontend/src/shared/space/galaxyModel.js` — changed.
    - b. Before: Exported `clumpNoise()` although only used inside `galaxyModel.js`.
    - c. Changed: Removed `export` keyword from `function clumpNoise`.
    - d. Why/proof: Trim unused export (Phase 4 F7); verified by lint/build.

77. `frontend/src/shared/Icon.jsx` (changed)
    - a. Path/action: `frontend/src/shared/Icon.jsx` — changed.
    - b. Before: Defined unused `chevron` SVG path entry.
    - c. Changed: Removed line 19 (`chevron`).
    - d. Why/proof: Remove unused icon entry (Phase 4 F7); verified by lint/build.

78. `frontend/src/shared/useHintFlash.js` (changed)
    - a. Path/action: `frontend/src/shared/useHintFlash.js` — changed.
    - b. Before: Returned unused `flash` callback alongside `hints` and `sanitizeEvent`.
    - c. Changed: Changed return statement to `{ hints, sanitizeEvent }`.
    - d. Why/proof: Remove unused return value (Phase 4 F7); verified by lint/build.

79. `frontend/INTEGRATION.md` (changed)
    - a. Path/action: `frontend/INTEGRATION.md` — changed.
    - b. Before: Marked Person 1/3 as MOCK, omitted 8 catalog rows, had outdated cover contract (claiming no DB column), listed 16-digit card rule, and lacked status code/reset/core documentation.
    - c. Changed: Restored all 8 catalog rows, marked Person 1/2/3 endpoints LIVE (with Person 4 remaining MOCK), updated cover contract (`Books.CoverImage` + `bookCoverUrl()`), updated card digits to 13–19, documented `me.php`, status codes, shared core helpers, and reset/test commands.
    - d. Why/proof: Keep contract doc aligned with live code (Phase 3 E7, Phase 6 H1).

80. `README.md` (changed)
    - a. Path/action: `README.md` — changed.
    - b. Before: Outdated setup instructions (no `reset_demo.bat`, no test commands, no cover/status/core docs, no Person 1–4 status).
    - c. Changed: Updated stack, setup, ownership/status table, shared core summary, status code/envelope rules, cover/profile image contract, reset/test commands, and project rules.
    - d. Why/proof: Documentation reflects final integrated state (Phase 6 H1).

81. `INTEGRATION_REPORT.md` (created)
    - a. Path/action: `INTEGRATION_REPORT.md` — created.
    - b. Before: Did not exist.
    - c. Changed: Added this full integration report covering status, test totals, problems table, per-file inventory, Person 4 checklist, limitations, and replay commands.
    - d. Why/proof: Phase 6 H3 deliverable.

## 5. Person 4 Status

Person 4 files were untouched (`git diff --name-status backup-before-integration..HEAD` shows zero changes under `backend/queries/adminOrders.php`, `backend/queries/reports.php`, `backend/api/admin/`, `backend/api/reports/`, `frontend/src/admin/`, and `frontend/src/catalog/mocks.js`).

What Person 4 must still implement:
- Queries in `backend/queries/adminOrders.php` and `backend/queries/reports.php` (plain functions using `db()`, prepared statements with `?`, integer cents math with `toCents`/`fromCents`, `bookCoverUrl()` for book covers, no comments).
- Admin-only endpoints (`requireAdmin()`):
  - `GET /api/admin/orders/customers.php`
  - `GET /api/admin/orders/customer-orders.php`
  - `GET /api/admin/orders/detail.php`
  - `GET /api/reports/sales.php`
  - `GET /api/reports/top-customers.php`
  - `GET /api/reports/top-books.php`
  - `GET /api/reports/book-orders.php`
  - `GET /api/reports/pending-orders.php`
- Use `cleanText(..., search: true)`, `cleanDateRange()`, `cleanCategory()`, `cleanIsbn()`, `cleanInt()`, and `likeEscape()` from `backend/core/validation.php`.
- Flip `useMocks` to `false` in `frontend/src/admin/api.js`, remove mock imports/branches, and only THEN delete `frontend/src/catalog/mocks.js` (and `frontend/src/admin/mocks.js`).
- Add `database/tests/reports_expected.sql` matching the seeded data in `01_users.sql`, `02_catalog.sql`, `03_orders.sql` (including the 500.00 customer tie, order 25 at `23:30:00`, orders older than 90 days, historical `UnitPrice` differences, and Religion sales).
- Add Person 4 scenarios to `tests/php/run_all.php` (Flow 4 customer browser, Flow 5 reports, authorization matrix, and static checks).

## 6. Known Limitations and Honest Warnings

- **Equal-to-below trigger gap (by spec):** `trg_books_create_replenishment` checks `OLD.StockQuantity > OLD.Threshold AND NEW.StockQuantity < NEW.Threshold`. If stock equals the threshold (e.g. `5`) and drops below it (e.g. `3`), no replenishment order is created. Documented and verified in `database/tests/triggers.sql`; schema was intentionally left unchanged.
- **PHP `gd` extension disabled:** `C:\xampp\php\php.exe -m` shows `fileinfo`, `curl`, `json`, `mbstring`, `openssl`, and `pdo_mysql` are enabled, while `gd` is NOT enabled in XAMPP's `php.ini`. `backend/core/upload.php` does not require `gd` (it uses `finfo` and built-in `getimagesize`, both verified for JPEG, PNG, and WebP). `tests/php/run_all.php` uses minimal base64 image fixtures instead of GD image functions.
- **Two `oxlint-disable-next-line` directives remain:** `frontend/src/shared/Session.jsx:128` and `frontend/src/shared/Toast.jsx:69` retain `// oxlint-disable-next-line react/only-export-components` so `npm run lint` passes with 0 warnings and 0 errors. These are linter directives, not prose comments.
- **`static $pdo` inside `backend/config/database.php`:** `backend/config/database.php` retains its internal singleton variable `static $pdo = null;` inside `db()`. Zero `$pdo` occurrences remain in `backend/api/`, `backend/queries/`, or `backend/core/`.
- **Search mode allows `%`:** `cleanText(..., $search = true)` in `backend/core/validation.php` and `RE_SEARCH_ALLOWED`/`RE_SEARCH_FULL` in `frontend/src/shared/validation.js` include `%` so `likeEscape()` can safely treat `%` literally in search queries (verified by G8 `title=%25` returning `[]`).
- **Person 4 untouched / untracked file left alone:** `PROJECT_COMPLETE_AUDIT_AND_AI_HANDOFF.md` was already untracked before Phase 0 and was left untouched and untracked.
- **Backup file gitignored:** `database/backup_before_integration.sql` holds the pre-integration dev database snapshot (users `admin1`, `ahmed.ali`, `mona.youssef`). Running `tests/php/run_all.php` drops/recreates the dev DB and leaves it in the clean `reset_demo.bat` seeded state.
- **Admin UI browser interaction not clicked manually:** Frontend was verified via `oxlint`, `vite build`, and live Vite proxy curl smoke tests (G18: `/api/ping.php`, `/api/auth/login.php`, `/api/auth/me.php`, and `/uploads/books/...` cover image). No automated headless browser click-through was executed.

## 7. How to Run Everything Again

```powershell
cd C:\xampp\htdocs\OrderProcessingSystem
cmd /c database\reset_demo.bat
C:\xampp\php\php.exe tests\php\validation_test.php
C:\xampp\php\php.exe tests\php\run_all.php
Get-Content -Raw database\tests\triggers.sql | C:\xampp\mysql\bin\mysql.exe -u root --force OrderProcessingSystem
Get-Content -Raw tests\p3_checks.sql | C:\xampp\mysql\bin\mysql.exe -u root OrderProcessingSystem
Push-Location frontend; npm run lint; npm run build; Pop-Location
```

To restore the original empty schema (for first-Admin testing):
```powershell
cmd /c database\reset_empty.bat
```

## Full `git diff --stat backup-before-integration` (before committing `INTEGRATION_REPORT.md`)

| File | Diff Stat |
| :--- | :--- |
| `.gitattributes` | `1 +` |
| `.gitignore` | `6 +-` |
| `README.md` | `101 +-` |
| `backend/api/admin-requests/decide.php` | `21 +-` |
| `backend/api/admin-requests/list.php` | `6 +-` |
| `backend/api/auth/backend/api/auth/reapply.php` | `27 -` |
| `backend/api/auth/login.php` | `29 +-` |
| `backend/api/auth/logout.php` | `15 +-` |
| `backend/api/auth/me.php` | `6 +-` |
| `backend/api/auth/reapply.php` | `18 +` |
| `backend/api/auth/register.php` | `27 +-` |
| `backend/api/auth/request-status.php` | `10 +-` |
| `backend/api/books/bookInput.php` | `109 --` |
| `backend/api/books/create.php` | `16 +-` |
| `backend/api/books/detail.php` | `3 +-` |
| `backend/api/books/search.php` | `12 +-` |
| `backend/api/books/update.php` | `19 +-` |
| `backend/api/cart/add.php` | `52 +-` |
| `backend/api/cart/remove.php` | `22 +-` |
| `backend/api/cart/update.php` | `45 +-` |
| `backend/api/cart/view.php` | `35 +-` |
| `backend/api/orders/checkout.php` | `137 +--` |
| `backend/api/orders/my-orders.php` | `70 +-` |
| `backend/api/ping.php` | `4 +-` |
| `backend/api/profile/update.php` | `49 +-` |
| `backend/api/profile/view.php` | `6 +-` |
| `backend/api/publisher-orders/confirm.php` | `9 +-` |
| `backend/api/publisher-orders/list.php` | `5 +-` |
| `backend/api/publishers/save.php` | `27 +-` |
| `backend/config/database.php` | `1 +` |
| `backend/core/auth.php` | `47 +-` |
| `backend/core/bootstrap.php` | `48 +-` |
| `backend/core/http.php` | `71 +-` |
| `backend/core/upload.php` | `93 ++` |
| `backend/core/validation.php` | `361 +++++++` |
| `backend/queries/bookInput.php` | `55 +` |
| `backend/queries/books.php` | `103 +-` |
| `backend/queries/cart.php` | `150 ++-` |
| `backend/queries/orders.php` | `96 +-` |
| `backend/queries/publisherOrders.php` | `7 +-` |
| `backend/queries/publishers.php` | `16 +-` |
| `backend/queries/system.php` | `6 +` |
| `backend/queries/users.php` | `1213 ++++------------------` |
| `database/README.md` | `18 +` |
| `database/reset_demo.bat` | `14 +` |
| `database/reset_empty.bat` | `12 +` |
| `database/seeds/01_users.sql` | `27 +-` |
| `database/seeds/02_catalog.sql` | `102 ++` |
| `database/seeds/03_orders.sql` | `71 ++` |
| `database/tests/triggers.sql` | `76 ++` |
| `frontend/INTEGRATION.md` | `57 +-` |
| `frontend/scripts/fetch-space-assets.mjs` | `294 ------` |
| `frontend/src/auth/Profile.jsx` | `4 +-` |
| `frontend/src/auth/mocks.js` | `84 --` |
| `frontend/src/catalog/BookForm.jsx` | `4 +-` |
| `frontend/src/catalog/api.js` | `119 ---` |
| `frontend/src/catalog/bookFormRules.js` | `17 +-` |
| `frontend/src/shared/Icon.jsx` | `1 -` |
| `frontend/src/shared/RequireRole.jsx` | `6 +-` |
| `frontend/src/shared/Session.jsx` | `14 +-` |
| `frontend/src/shared/api.js` | `6 +-` |
| `frontend/src/shared/space/galaxyFallback.js` | `0` |
| `frontend/src/shared/space/galaxyModel.js` | `2 +-` |
| `frontend/src/shared/space/galaxyShaders.js` | `0` |
| `frontend/src/shared/space/galaxyStars.js` | `0` |
| `frontend/src/shared/space/galaxyWebGL.js` | `0` |
| `frontend/src/shared/useHintFlash.js` | `2 +-` |
| `frontend/src/shared/validation.js` | `11 +-` |
| `frontend/src/shopping/Cart.jsx` | `33 +-` |
| `frontend/src/shopping/Checkout.jsx` | `4 +-` |
| `frontend/src/shopping/mocks.js` | `111 --` |
| `tests/RESULTS.md` | `35 +` |
| `tests/http/p1_auth.http` | `69 ++` |
| `tests/http/p2_catalog.http` | `63 ++` |
| `tests/http/p3_cart_orders.http` | `582 +----------` |
| `tests/p3_checks.sql` | `67 +-` |
| `tests/php/run_all.php` | `1345 +++++++++++++++++++++++++` |
| `tests/php/validation_test.php` | `195 ++++` |
| `uploads/books/.htaccess` | `4 +` |
| `uploads/users/.htaccess` | `4 +` |

Total (80 files before this report file): `3,620 insertions(+), 2,987 deletions(-)`.

## New Bugs Discovered During Testing (Not in the Original Audit)

1. **59-char invalid bcrypt dummy hash in Person 1 endpoints:** `login.php`, `request-status.php`, and `reapply.php` originally used `$2y$10$usesomesillystringfore7hLuam/.QzIts.pGVU6.rgWYWRMurphy` (59 characters instead of 60), so `password_verify()` returned instantly instead of performing a real bcrypt check. Replaced with a verified 60-char hash via `dummyPasswordHash()`.
2. **`request-status.php` and `reapply.php` returned 403 on empty `{}` body:** Discovered on initial `run_all.php` Run 1 (G1/G2). Fixed to call `cleanUsername`/`cleanPassword` directly (400 on empty/malformed input, 403 on wrong credentials).
3. **Concurrent double-checkout race on a single user's cart:** Tracing `REPEATABLE READ` before coding Phase 4 revealed two simultaneous checkout calls for the same user could both read non-empty `Cart_Items` before locking `Books` and create two orders when stock >= 2. Fixed by locking `Carts` then `Cart_Items ... ORDER BY ISBN ASC FOR UPDATE` before locking `Books ... ORDER BY ISBN ASC FOR UPDATE`.
4. **Deleted-user vs role-changed distinction in `my-orders.php`:** Fixed to return `401` (and clear session) when the user row is missing, and `403` when the row exists with a non-Client role.
5. **PHP `gd` extension disabled in XAMPP:** Discovered via `php.exe -m`. Confirmed `upload.php` works with `fileinfo` + built-in `getimagesize` alone.
6. **Test-runner bugs fixed before the 3 clean runs (not backend bugs):**
   - `G4`: `'<script>1'` is valid printable ASCII (`0x21–0x7E`, 9 chars); changed invalid test value to `"pass\tword"`.
   - `G8`: `?author=Tarek` matches 3 seeded books (`Tarek El-Masry` x2 + `Nadia Tarek` x1), not 2.
   - `G9`: PHP CLI stat cache returned stale `true` for `!is_file()` after Apache deleted the replaced cover; added `clearstatcache()`.
   - `G12`: Expected total was `700.0` (200 left in cart from blank-address test + 500 newly added), not `500.0`.
   - `G16`: Checking raw unexecuted `.png` bytes for the literal marker string matched the PHP source code itself; changed payload to compute `4000 + 5876` and asserted `POLYGLOT_9876` absent and `Content-Type: image/png`.
   - `G17`: Test firstName `'E2E'` contained digit `'2'`, rejected correctly by `cleanName()`; changed to `'Ede'`.
   - `G19`: Grep regex matched internal array key `'passwordHash' => $newPasswordHash` passed to `updateUserProfile()`; tightened regex to response keys (`PasswordHash`).
