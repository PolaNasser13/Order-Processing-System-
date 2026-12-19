# ORDER PROCESSING SYSTEM — COMPLETE TECHNICAL AUDIT & AI HANDOFF REPORT

> **Audit Date:** 2026-12-19  
> **Repository Root:** `C:\xampp\htdocs\OrderProcessingSystem`  
> **Inspected Commit:** `7176853d48e60fe99a879fcc40adaf0ed7b64a1b` (`main`, clean working tree, synced with `origin/main`)  
> **Audit Mode:** Strictly read-only (only this report file was created; no source, config, SQL, or database state was modified).  
> **Status Tags Used Throughout:** `VERIFIED` | `INFERRED` | `UNKNOWN` | `NOT IMPLEMENTED` | `PARTIALLY IMPLEMENTED`

---

## 1. Executive Summary

**OrderProcessingSystem** (branded in the UI as **AlexBook**) is a full-stack online bookstore built for an Alexandria University Database Systems course (Fall 2026) by a four-person student team. The intended stack is **React 19 + Vite 8 + Bootstrap 5** (frontend), **plain PHP 8 + PDO** with no framework or Composer (backend), and **MySQL/MariaDB** on XAMPP (database).

### Current System Health (VERIFIED)

The repository is **NOT currently runnable end-to-end**, despite clean frontend builds and mostly working Person 2/Person 3 backend code, due to severe merge and integration defects in **Person 1** plus unstarted **Person 4** backend work:

| Module | Owner | Backend Status | Frontend Status | Live Integration Status |
| :--- | :--- | :--- | :--- | :--- |
| **Auth, Users, Profile, Admin Requests** | Person 1 | **BROKEN** (fatal parse error in `backend/queries/users.php` at line 267 + 17 missing symbols + misplaced `reapply.php`) | Complete UI, mocks removed (`auth/api.js`) | **CRITICAL BLOCKER** — `/api/auth/me.php` returns HTTP `500`; `/api/auth/reapply.php` returns HTTP `404` |
| **Books, Publishers, Publisher Orders** | Person 2 | **IMPLEMENTED** (all 8 endpoints + 3 query files lint-clean, no missing symbols) | Complete UI, `useMocks = false` (dead mock branches remain) | **PARTIALLY INTEGRATED** — blocked on login; cover path convention conflicts with Person 3; missing input validation on search/detail |
| **Cart, Checkout, Customer Orders** | Person 3 | **IMPLEMENTED** (all 6 endpoints + 2 query files lint-clean; 4 historical bugs verified fixed) | Complete UI, mocks removed (`shopping/api.js`) | **PARTIALLY INTEGRATED** — blocked on login; double `/uploads/uploads/` cover URL mismatch with Person 2; unrun live HTTP suite |
| **Admin Customer/Order Browser & 5 Reports** | Person 4 | **NOT IMPLEMENTED** (empty `<?php` query stubs; `.gitkeep` only in API dirs) | Complete UI, still running `useMocks = true` | **NOT STARTED** on backend |

### Key Headline Findings

1. **P0 Fatal Syntax Error (`VERIFIED`):** `backend/queries/users.php` has an entire AI-generated Markdown response (code fences, `[cite: ...]`, endpoints, SQL seed, tests, and JSX files) pasted starting at line 267 (` ```[cite: 12, 17, 26]`). PHP 8.2.12 fails to parse it; live `GET /api/auth/me.php` returns HTTP `500`.
2. **P0 Missing Person 1 Helper Layer (`VERIFIED`):** Static symbol analysis found **17 undefined symbols** referenced across Person 1's endpoints: `$pdo` (expected variable instead of `db()`) and 16 functions (`requestInput`, `cleanAddress`, `cleanEmail`, `cleanEnum`, `cleanInt`, `cleanName`, `cleanPassword`, `cleanPhone`, `cleanText`, `cleanUsername`, `currentRole`, `currentUserId`, `deleteFileQuietly`, `loginSession`, `logoutSession`, `saveUploadedImage`).
3. **P0 Misplaced Endpoint (`VERIFIED`):** `reapply.php` was committed to `backend/api/auth/backend/api/auth/reapply.php` instead of `backend/api/auth/reapply.php`. Live `POST /api/auth/reapply.php` returns HTTP `404`. Hitting the misplaced path leaks an HTML fatal error with the full Windows filesystem path (`HTTP 200`).
4. **P1 Seed Password Mismatch (`VERIFIED`):** `database/seeds/01_users.sql` documents a dev password in line 1, but the bcrypt hash on line 2 does **not** match it (it is the widely known Laravel factory placeholder hash for a different word).
5. **P1 Cross-Module Cover URL Bug (`VERIFIED`):** Person 2 stores `'uploads/books/book-<hex>.<ext>'` in `Books.CoverImage` and outputs `'/' . $row['coverImage']` (`'/uploads/books/...'`), whereas Person 3 prepends `'/uploads/' . $row['CoverImage']`, producing broken `'/uploads/uploads/books/...'` URLs in Cart and My Orders responses.
6. **P1 Person 4 Backend Absent (`NOT IMPLEMENTED`):** No PHP endpoints exist under `backend/api/admin/orders/` or `backend/api/reports/`; `backend/queries/adminOrders.php` and `backend/queries/reports.php` contain only `<?php`.
7. **Frontend Build & Lint Healthy (`VERIFIED`):** `npm run lint` (`oxlint`) reports **0 warnings, 0 errors** across 80 files; isolated `vite build` succeeds in 257 ms (`122` modules).
8. **Person 3 Historical Fixes Intact (`VERIFIED`):** All four previously reported Cart/Orders bugs are confirmed fixed in the current code, and `41/41` isolated PHP unit assertions on Person 3 pure helpers passed. Full HTTP/DB integration tests were **not** re-run (destructive + auth blocked).
9. **Merge Hygiene Regressions (`VERIFIED`):** `frontend/INTEGRATION.md` lost all 8 `catalog` rows during merge `861cf5f`; `frontend/scripts/fetch-space-assets.mjs` (deleted in `80de42e`, imports missing dependency `sharp`) was silently reintroduced during merge `a698ad7`; 4 zero-byte files remain under `frontend/src/shared/space/`.

---

## 2. Current Git State

All items below are `VERIFIED` directly via `git` commands executed on 2026-12-19.

### 2.1 Repository Metadata

| Property | Value |
| :--- | :--- |
| **Repository Root** | `C:/xampp/htdocs/OrderProcessingSystem` |
| **Current Branch** | `main` |
| **Tracking Branch** | `origin/main` (ahead `0`, behind `0` — in sync) |
| **Remote (`origin`)** | `git@github.com:PolaNasser13/Order-Processing-System-.git` (fetch & push) |
| **HEAD Commit** | `7176853d48e60fe99a879fcc40adaf0ed7b64a1b` |
| **HEAD Parents** | `a698ad7` (first parent: local `main` after P3 merge), `7fd7c36` (second parent: `origin/main` after P1 commits + P2 PR #1) |
| **HEAD Author & Date** | `PolaNasser13 <gjfcdg1@gmail.com>` — `2026-12-19 20:49:44 +0200` |
| **HEAD Message** | `Merge remote main and keep GitHub versions` |
| **Working Tree (before this report)** | Clean (`## main...origin/main`) |
| **Modified Tracked Files** | None |
| **Staged Changes** | None |
| **Unstaged Changes** | None |
| **Deleted Files** | None |
| **Untracked Files (before this report)** | None |
| **Unresolved Merge Conflicts** | None (`git ls-files -u` returned empty) |

### 2.2 Local & Remote Branches

| Ref | Commit | Upstream | Ahead/Behind | Subject |
| :--- | :--- | :--- | :--- | :--- |
| `main` (HEAD) | `7176853` | `origin/main` | synced (`0/0`) | Merge remote main and keep GitHub versions |
| `feature/cart-orders` | `4ee138c` | `origin/feature/cart-orders` | `[ahead 3]` | Done Orders, Carts |
| `feature/books-inventory` | `1fe764f` | `origin/feature/books-inventory` | `[behind 22]` | Done Frontend |
| `feature/authentication` | `1fe764f` | `origin/feature/authentication` | synced | Done Frontend |
| `feature/admin-reports` | `1fe764f` | `origin/feature/admin-reports` | synced | Done Frontend |
| `origin/main` | `7176853` | — | — | Merge remote main and keep GitHub versions |
| `origin/feature/books-inventory` | `861cf5f` | — | — | Merge branch 'main' into feature/books-inventory |
| `origin/feature/cart-orders` | `1fe764f` | — | — | Done Frontend |
| `origin/feature/authentication` | `1fe764f` | — | — | Done Frontend |
| `origin/feature/admin-reports` | `1fe764f` | — | — | Done Frontend |

> **Observation:** Person 1 (`Mohamed Abdelmonem`) committed directly onto `main` rather than pushing to `origin/feature/authentication`, which still points at baseline `1fe764f`. Person 3 (`PolaNasser13`) merged local `feature/cart-orders` (`4ee138c`) into `main` without pushing `feature/cart-orders`. Person 2 (`Abdelrahman Mohamed`) worked on `feature/books-inventory`, merged `main` into it (`861cf5f`), and merged PR #1 (`7fd7c36`).

### 2.3 Git Authors

- `PolaNasser13 <gjfcdg1@gmail.com>` (Person 3 — Cart/Orders, frontend foundation, shared/app, cleanup, final merge)
- `Mohamed Abdelmonem <140518358+Moh-Abdelmonem@users.noreply.github.com>` (Person 1 — Auth/Users/Profile/Admin Requests)
- `Abdelrahman Mohamed <abdelrahman20205050@gmail.com>` (Person 2 — Books/Publishers/Publisher Orders)
- **No commits from Person 4.**

### 2.4 Merge & Recent Commit Topology (Since Baseline `1fe764f`)

```text
1fe764f (Done Frontend — common baseline for all four modules)
 ├── 80de42e → 89944b2 → c31c144 → cbe8482 → a59e27b  [PolaNasser13: frontend cleanup/contracts/auth UI/zero-byte space files]
 │    ├── 659bb72 → 6ed9df7 → d0ef93a → e95b7ac → 0557e57 → bcb8fb1 → 8ef9c35
 │    │   → 970c19a → bd1ef49 → f4e0432 → 1827579 → 00d3935 → 0bfd146 → 25ebec8  [Mohamed Abdelmonem: Person 1]
 │    │    └── 7fd7c36  [Abdelrahman Mohamed: Merge PR #1 from feature/books-inventory (861cf5f)]
 │    └── a698ad7  [PolaNasser13: Merge cart-orders (4ee138c) into main]
 │         └── 7176853  [PolaNasser13: Merge remote main (7fd7c36) and keep GitHub versions]  <-- HEAD
 ├── 51d9aab → 4e1b869 → 861cf5f (merges 25ebec8)  [Abdelrahman Mohamed: Person 2]
 └── cc506ec → 67df523 → 4ee138c  [PolaNasser13: Person 3]
```

### 2.5 Exact Changes Introduced by Each Recent Stream

- **Pre-merge frontend polish (`1fe764f..a59e27b`, PolaNasser13):**
  - `80de42e` — removed `frontend/src/assets/galaxy/milky-way.webp` (415 KB), deleted `frontend/scripts/fetch-space-assets.mjs`, updated `package.json`/`package-lock.json` (removed unused dependency, likely `three`).
  - `89944b2` — aligned validation limits, `CATEGORIES` import path, `FormData` `authors[]`, cover contract in `INTEGRATION.md`, and mocks.
  - `c31c144` — fixed `AdminRequestStatus` `onBack` prop, added request status check & reapply UI in `SignInForm.jsx` and `auth/api.js`.
  - `cbe8482` — synced `session-expired` events, reset `Profile` `imageFile`, fixed `Shell` active routes, removed dead checks/exports.
  - `a59e27b` — message `Edit Frontend`; re-touched 4 zero-byte files under `frontend/src/shared/space/`.
- **Person 1 stream (`a59e27b..25ebec8`, Mohamed Abdelmonem, 14 commits):**
  - `659bb72` — modified `frontend/src/shared/Session.jsx` (+39/-4) to call `getCurrentUser()` (`/api/auth/me.php`) on mount.
  - `6ed9df7` — misleading commit message `"Update print statement from 'Hello' to 'Goodbye'"`; replaced 2-line stub `backend/queries/users.php` with **1,134 lines** containing PHP query functions (lines 1–266) followed by raw Markdown (lines 267–1134).
  - `d0ef93a`..`00d3935` — added `backend/api/auth/{register,login,logout,me,request-status}.php`, **misplaced** `backend/api/auth/backend/api/auth/reapply.php`, `backend/api/profile/{view,update}.php`, `backend/api/admin-requests/{list,decide}.php`.
  - `0bfd146` — added `database/seeds/01_users.sql` (27 lines).
  - `25ebec8` — stripped mocks from `frontend/src/auth/api.js` (+7/-121).
- **Person 2 stream (`1fe764f..4e1b869` + merge `861cf5f` + PR #1 `7fd7c36`, Abdelrahman Mohamed):**
  - `51d9aab` (`books-inventory done`) — added `.gitignore` entries for `uploads/books/*`, `uploads/books/.gitkeep`, `backend/api/books/{bookInput,create,detail,search,update}.php`, `backend/api/publishers/{list,save}.php`, `backend/api/publisher-orders/{list,confirm}.php`; added `CoverImage VARCHAR(255) NULL` to `database/OrderProcessingSystem_Schema.sql`; flipped `useMocks = false` in `frontend/src/catalog/api.js`; updated `frontend/src/catalog/bookFormRules.js` and `frontend/INTEGRATION.md`.
  - `4e1b869` (`book api update`) — implemented `backend/queries/{books,publishers,publisherOrders}.php`.
  - `861cf5f` (merge `main` into `feature/books-inventory`) — **dropped all 8 `catalog` rows from `frontend/INTEGRATION.md`**.
  - `7fd7c36` — PR #1 merged Person 2 into `origin/main` (17 files, +481/-14 vs `25ebec8`).
- **Person 3 stream (`1fe764f..4ee138c` + merge `a698ad7`, PolaNasser13):**
  - `cc506ec` — implemented `backend/api/cart/{view,add,update,remove}.php`, `backend/api/orders/{checkout,my-orders}.php`, `backend/queries/{cart,orders}.php`, wired `frontend/src/shopping/{api.js,OrderConfirmation.jsx,OrderDetails.jsx}`, deleted `shopping/mocks.js`, added `tests/http/p3_cart_orders.http` (304 lines) and `tests/p3_checks.sql`.
  - `67df523` — removed comments across 16 PHP & 4 JS files (including `frontend/scripts/fetch-space-assets.mjs`!), deleted `tests/http/p3_cart_orders.http` and `tests/p3_checks.sql`.
  - `4ee138c` — fixed P3 Bugs #1–#4, added `CoverImage VARCHAR(255) NULL` to `OrderProcessingSystem_Schema.sql` independently, restored expanded `tests/http/p3_cart_orders.http` (589 lines) and `tests/p3_checks.sql` (77 lines).
  - `a698ad7` — merged `4ee138c` into `a59e27b`. **Side effect:** `shopping/mocks.js` stayed in `main`? (Actually `git diff 1fe764f..7176853` shows `shopping/mocks.js` still exists with 2-line change — `a698ad7` kept the `cbe8482`-modified version over `cc506ec`'s delete!) AND `frontend/scripts/fetch-space-assets.mjs` was **reintroduced** (modified in `67df523` vs deleted in `80de42e`).
- **Final merge (`7176853`, `a698ad7` + `7fd7c36`):**
  - Kept GitHub (`7fd7c36`) versions on 31 files (all of Person 1, Person 2, `.gitignore`, `OrderProcessingSystem_Schema.sql`, `INTEGRATION.md`, `uploads/books/.gitkeep`, `auth/api.js`, `catalog/api.js`, `Session.jsx`).
  - Kept all 22 files unique to `a698ad7` (Person 3 backend/shopping/tests, comment-stripped `core/` & `config/`, reintroduced `fetch-space-assets.mjs`, stub `adminOrders.php`/`reports.php`).

### 2.6 Notable Pre-Existing Drift vs. Previous Reports

- `tests/http/p3_cart_orders.http` line 5 still says Person 1 auth endpoints are pending — they now exist on disk, but are broken.
- `frontend/INTEGRATION.md` is stale: says "All modules currently run with `useMocks = true`", lacks the 8 `catalog` rows, claims `Books` has no `CoverImage` column, and claims no `/api/auth/me.php` endpoint exists.
- Previous test counts (e.g. `274/274`) do **NOT** apply to the current merged HEAD `7176853`.

---

## 3. Project Overview

### 3.1 Purpose (`VERIFIED` from `README.md` & `order_processing_system_complete_documentation.md`)

**OrderProcessingSystem (AlexBook)** is an online bookstore management and e-commerce system supporting catalog management, automatic publisher replenishment via database triggers, customer shopping carts, simulated card checkout, historical order tracking, multi-Admin approval workflows, and operational reporting.

### 3.2 User Roles (`VERIFIED`)

Exactly two stored roles exist in `Users.Role` (`ENUM('Admin', 'Client')`):

- **Client (Customer):** Register directly (all 7 attributes required), sign in (must select `Client` account type), edit profile/password/profile image, search/browse books, manage cart (add/view/update qty/remove), check out with credit card number & expiry (validated, never stored), view past orders & order details, and log out (expected to clear all `Cart_Items`).
- **Admin:** First Admin registers directly while `System_Settings.first_admin_created = '0'`. Every subsequent Admin submits an `Admin_Registration_Requests` row (`Pending`) and must be approved by an existing Admin. Rejected applicants may check status and reapply. Admins manage books (add/edit/stock/threshold/cover), publishers (add/edit), publisher replenishment orders (list/pending/confirm), Admin registration requests (list/approve/reject), customer order history browser, five operational reports, and their own profile.

### 3.3 Core Business Workflows — Intended vs. Actual

| Workflow | Intended Behavior (Docs) | Actual Current Code | Difference / Gap |
| :--- | :--- | :--- | :--- |
| **Client Sign-Up** | Validate 7 fields, check uniqueness in `Users` & `Pending` requests, insert `Client`, hash password. | UI & `register.php` implement this flow; `register.php` also auto-logs in new Client. | Blocked by fatal error & missing helpers in Person 1. Auto-login on signup differs subtly from doc ("only registered users can log in", usually benign). |
| **First & Subsequent Admin Sign-Up** | Transaction locking `first_admin_created` `FOR UPDATE`; later Admins become `Pending` requests; any Admin approves/rejects; rejected can reapply. | `users.php` lines 70–236 implement the DB logic; `register.php` & `decide.php` call it. | Blocked by `users.php` parse error + missing helpers. `register.php` fails to check `usernameOrEmailTaken` for later Admin requests; `decideAdminRequest` self-approval guard checks wrong condition after `INSERT`; `reapply.php` is in the wrong path. |
| **Sign-In / Session / Me** | Verify `password_verify` and `Users.Role === accountType`; generic error; PHP session authority; never return `PasswordHash`. | `login.php` implements timing-safe dummy verify & role match; `me.php` returns minimal user; `Session.jsx` hydrates from `sessionStorage` + `me.php`. | Blocked by P1 errors. `login.php` returns `403` (not `401`). Session cookie lacks `HttpOnly`/`SameSite`/`Secure`. No CSRF protection. `api.js` emits `session-expired` on **any** `401`. |
| **Logout + Cart Clearing** | End session and delete all `Cart_Items` rows for signed-out Client. | `logout.php` calls `clearCartForUser($userId)` if Client, then `logoutSession()`. | Blocked by missing `currentUserId`, `currentRole`, `logoutSession`. Also creates a `Carts` row if Client had none, and fails with `500` (without logging out) if session user was deleted. |
| **Catalog Search & Book Management** | Search by ISBN, title, author, publisher, category (no duplicates); Admin add/edit book with authors, threshold, stock `>= 0`. | Implemented in `books.php`, `bookInput.php`, `api/books/*.php`. `GROUP_CONCAT` subquery avoids duplicate rows. | `search.php` & `detail.php` skip `INTEGRATION.md` validation; `saveCover()` adds `CoverImage` column contrary to `INTEGRATION.md` and stores `'uploads/books/...'` prefix; `updateBook` doesn't delete old cover file; `move_uploaded_file` result unchecked. |
| **Publisher Replenishment & Triggers** | Stock drop `OLD > OLD.Threshold AND NEW < NEW.Threshold` inserts `Pending` `Publisher_Orders` (qty `10`). Admin confirms → stock increases once. | DB triggers verified installed on live MariaDB; `confirmPublisherOrder` uses `WHERE PublisherOrderID = ? AND Status = 'Pending'`. | Confirm returns `400` for both missing (`404`) and already-confirmed (`409`). |
| **Cart Management** | Create/get cart per Client; add/view/update/remove; server totals; stock limit checks; reject invalid qty. | Implemented in `cart.php` and `api/cart/*.php`; strict integer parsing via `parseCartInt`. | `cart/view.php` produces double `/uploads/uploads/` `coverUrl`; floats used instead of cents; `cart/add.php` lacks row lock/transaction (race risk). |
| **Checkout** | Validate card (Luhn) & non-past expiry (never store); single transaction with `FOR UPDATE`, stock check, order + `Order_Items` (`UnitPrice` snapshot), `UPDATE Books` (fires triggers), clear cart, rollback on error. | Implemented in `checkout.php` + `orders.php`. Card never persisted. Address trimmed & required. | Frontend caps card to 16 digits while backend accepts 13–19. Float math used. Locks ordered by `Title, ISBN` rather than `ISBN` alone. No deadlock (`1213`) retry. |
| **My Orders** | Client sees only own orders with details, historical `UnitPrice`, total. | Implemented in `my-orders.php` + `orders.php`. Strict `parseOrderId`. | Double `/uploads/uploads/` `coverUrl`; float math; N+1 item query. |
| **Profile & Uploads** | Edit personal info, optional password, optional profile image saved in `uploads/users/`. | UI complete in `Profile.jsx`; `profile/view.php` & `update.php` written. | Blocked by P1 errors (`saveUploadedImage`, `deleteFileQuietly`, `requestInput`, etc. missing). Upload path convention (`users/...` vs `uploads/users/...`) must match `Shell.jsx` (`/uploads/${user.profileImage}`). |
| **Admin Orders & 5 Reports** | Customer search, customer orders, order detail; 5 SQL reports. | Frontend complete (`useMocks = true`). Backend **NOT IMPLEMENTED**. | Entire backend missing. |

---

## 4. Technology Stack

All versions below are `VERIFIED` from manifests or CLI output unless marked otherwise.

| Layer | Technology | Version | Notes |
| :--- | :--- | :--- | :--- |
| **OS / Host** | Windows + XAMPP | `VERIFIED` | Apache & MySQL running as Windows services (`Apache2.4`, `mysql`) |
| **Web Server** | Apache | `2.4.58 (Win64)` + OpenSSL `3.1.3` | Verified via HTTP `Server` header |
| **Backend Runtime** | PHP | `8.2.12 (cli / ZTS VC19 x64)` | No Composer, no framework, plain PHP + PDO |
| **Database** | MariaDB (XAMPP) | `10.4.32-MariaDB` | InnoDB, `utf8mb4_general_ci`, `lower_case_table_names=1` |
| **Frontend Runtime / Build** | Node.js / npm / Vite | Node `v22.23.2`, npm `10.9.8`, Vite `8.4.4` (locked `^8.4.3`) | ESM (`"type": "module"`) |
| **Frontend Framework** | React / React DOM | `^19.3.1` | Function components, hooks |
| **Routing** | `react-router-dom` | `^7.18.8` | `BrowserRouter` |
| **UI / CSS** | Bootstrap + custom CSS | `bootstrap ^5.3.9` | Dark design token system in `theme.css` |
| **Fonts** | Fontsource variable fonts | `^5.3.1` | `Newsreader`, `Figtree`, `JetBrains Mono` |
| **Linter** | `oxlint` | `^1.97.0` | `plugins: ["react", "oxc"]` |
| **Vite React Plugin** | `@vitejs/plugin-react` | `^6.3.1` | — |
| **Orphaned Script Dep** | `sharp` | NOT INSTALLED | Imported by dead `frontend/scripts/fetch-space-assets.mjs` |
| **Testing Tools** | VS Code REST Client (`.http`) + SQL script | Manual | No PHPUnit, Vitest, Jest, Playwright, or Cypress |

---

## 5. Repository Structure

```text
OrderProcessingSystem/
├── .gitignore                              # Ignores node_modules, dist, .DS_Store, *.log, uploads/{users,books}/* (keeps .gitkeep)
├── README.md                               # Stack, setup, ownership table, project rules, code style
├── order_processing_system_complete_documentation.md  # 871 lines: course spec, team plan, ERD, canonical SQL schema (pre-CoverImage)
├── backend/
│   ├── config/
│   │   └── database.php                    # db() PDO singleton (MariaDB/MySQL, localhost, root, empty password, emulated prepares off)
│   ├── core/
│   │   ├── bootstrap.php                   # display_errors=0, loads config/http/auth, session_start, JSON header, global exception handler
│   │   ├── http.php                        # send(), ok(), fail(), requireMethod(), jsonInput()
│   │   └── auth.php                        # requireLogin(), requireClient(), requireAdmin()
│   ├── queries/
│   │   ├── users.php                       # [P1 - BROKEN] 266 lines of PHP + 868 lines of pasted Markdown/code (parse error line 267)
│   │   ├── books.php                       # [P2 - OK] searchBooks, getBook, createBook, updateBook, saveBookAuthors
│   │   ├── publishers.php                  # [P2 - OK] getPublishers, getPublisher, addPublisher, updatePublisher
│   │   ├── publisherOrders.php             # [P2 - OK] getPublisherOrders, getPublisherOrder, confirmPublisherOrder
│   │   ├── cart.php                        # [P3 - OK] parseCartInt, role check, cart CRUD, clearCartForUser
│   │   ├── orders.php                      # [P3 - OK] shipping address, FOR UPDATE lock, order creation, stock update, history queries
│   │   ├── adminOrders.php                 # [P4 - STUB] `<?php` only (7 bytes)
│   │   └── reports.php                     # [P4 - STUB] `<?php` only (7 bytes)
│   └── api/
│       ├── ping.php                        # Health check: SELECT 1 -> {"status":"alive"}
│       ├── auth/
│       │   ├── login.php                   # [P1 - BROKEN] Undefined $pdo & helpers
│       │   ├── logout.php                  # [P1 - BROKEN] Undefined session helpers; unguarded clearCartForUser
│       │   ├── me.php                      # [P1 - BROKEN] Live HTTP 500
│       │   ├── register.php                # [P1 - BROKEN] Undefined $pdo & helpers; missing Admin taken check
│       │   ├── request-status.php          # [P1 - BROKEN] Undefined $pdo & helpers
│       │   └── backend/api/auth/
│       │       └── reapply.php             # [P1 - MISPLACED] Double-nested path; wrong require depth -> HTTP 200 HTML fatal
│       ├── profile/
│       │   ├── view.php                    # [P1 - BROKEN] Undefined $pdo & logoutSession
│       │   └── update.php                  # [P1 - BROKEN] Undefined $pdo, validators, upload helpers
│       ├── admin-requests/
│       │   ├── list.php                    # [P1 - BROKEN] Undefined $pdo
│       │   └── decide.php                  # [P1 - BROKEN] Undefined $pdo & validators
│       ├── books/
│       │   ├── bookInput.php               # [P2 - OK] Shared helper (not an endpoint): readBook, readAuthors, saveCover
│       │   ├── search.php                  # [P2 - OK] GET search (passes raw $_GET)
│       │   ├── detail.php                  # [P2 - OK] GET by isbn
│       │   ├── create.php                  # [P2 - OK] POST Admin create
│       │   └── update.php                  # [P2 - OK] POST Admin update
│       ├── publishers/
│       │   ├── list.php                    # [P2 - OK] GET Admin list
│       │   └── save.php                    # [P2 - OK] POST Admin create/update
│       ├── publisher-orders/
│       │   ├── list.php                    # [P2 - OK] GET Admin list (optional status filter)
│       │   └── confirm.php                 # [P2 - OK] POST Admin confirm
│       ├── cart/
│       │   ├── view.php                    # [P3 - OK*] GET Client cart (*double /uploads/ bug)
│       │   ├── add.php                     # [P3 - OK] POST Client add
│       │   ├── update.php                  # [P3 - OK] POST Client update qty
│       │   └── remove.php                  # [P3 - OK] POST Client remove
│       ├── orders/
│       │   ├── checkout.php                # [P3 - OK] POST Client transactional checkout
│       │   └── my-orders.php               # [P3 - OK*] GET Client orders/detail (*double /uploads/ bug)
│       ├── admin/orders/.gitkeep           # [P4 - NOT IMPLEMENTED]
│       └── reports/.gitkeep                # [P4 - NOT IMPLEMENTED]
├── database/
│   ├── OrderProcessingSystem_Schema.sql    # 181 lines: 12 tables, 11 FKs, CHECKs, 5 triggers, includes Books.CoverImage
│   └── seeds/
│       └── 01_users.sql                    # 27 lines: 2 Admins, 8 Clients, 3 Admin requests (hash mismatch!)
├── frontend/
│   ├── index.html, package.json, package-lock.json, vite.config.js, .oxlintrc.json, .gitignore, README.md
│   ├── INTEGRATION.md                      # Stale contract doc (missing catalog rows after merge 861cf5f)
│   ├── public/favicon.svg
│   ├── dist/                               # Existing gitignored build output (not modified by this audit)
│   ├── scripts/
│   │   └── fetch-space-assets.mjs          # [ORPHANED] Reintroduced by merge a698ad7; imports uninstalled `sharp`
│   └── src/
│       ├── main.jsx                        # React root, BrowserRouter, Bootstrap + theme.css + motion.css
│       ├── app/                            # App.jsx, Shell.jsx/.css, NotFound.jsx
│       ├── shared/                         # api.js, Session.jsx, RequireRole.jsx, validation.js, format.js, categories.js, UI kit, Book3D/BookCover/CategoryBook, Toast, Dialog, Drawer, space/
│       │   └── space/                      # Space.jsx, Galaxy.jsx, Starfield.jsx, galaxyLayers.js, galaxyModel.js, Space.css + 4 zero-byte files (galaxy{Fallback,Shaders,Stars,WebGL}.js)
│       ├── auth/                           # [P1] routes.jsx, api.js (LIVE), mocks.js (unused except shopping/mocks.js), AuthPage, SignInForm, SignUpForm, AdminRequestStatus, AdminRequests, Profile
│       ├── catalog/                        # [P2] routes.jsx, api.js (useMocks=false, dead mock code), mocks.js (still imported by admin/api.js & shopping/mocks.js), BookSearch, BookCard, BookDrawer, BookForm, bookFormRules, BookCoverInput, CategoryTabs, Publishers, PublisherOrders
│       ├── shopping/                       # [P3] routes.jsx, api.js (LIVE), mocks.js (unused), Cart, Checkout, OrderConfirmation, MyOrders, OrderDetails
│       └── admin/                          # [P4] routes.jsx, api.js (useMocks=true), mocks.js, Customers, CustomerOrders, AdminOrderDetails, Reports + reports/{Sales,TopCustomers,TopBooks,BookOrders,PendingOrders}Report.jsx
├── tests/
│   ├── http/p3_cart_orders.http            # 589 lines: P3 REST Client test collection (Groups A–F)
│   └── p3_checks.sql                       # 77 lines: P3 SQL state verification queries
└── uploads/
    ├── books/.gitkeep                      # Runtime target for book cover images (currently empty)
    └── users/.gitkeep                      # Runtime target for user profile images (currently empty)
```

---

## 6. System Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 SPA<br/>http://localhost:5173)"]
    Vite["Vite Dev Server Proxy<br/>/api -> /OrderProcessingSystem/backend/api<br/>/uploads -> /OrderProcessingSystem/uploads"]
    Apache["Apache 2.4.58 + PHP 8.2.12<br/>/OrderProcessingSystem/backend/api/**/*.php"]
    Core["backend/core/<br/>bootstrap.php, http.php, auth.php"]
    Queries["backend/queries/<br/>users, books, publishers, publisherOrders,<br/>cart, orders, adminOrders (stub), reports (stub)"]
    DB[("MariaDB 10.4.32<br/>OrderProcessingSystem<br/>12 InnoDB tables, 5 triggers")]
    FS[("uploads/books/<br/>uploads/users/")]

    Browser -->|"fetch() JSON / FormData<br/>(no explicit credentials option)"| Vite
    Vite -->|"HTTP same-origin proxy"| Apache
    Apache --> Core
    Apache --> Queries
    Queries -->|"PDO prepared statements (db())"| DB
    Apache -->|"file upload / static serving"| FS
```

### Architectural Rules vs. Reality

1. **No SQL in `backend/api/`:** `VERIFIED` compliant across all inspected API files (all SQL is in `backend/queries/*.php`).
2. **PDO prepared statements:** `VERIFIED` compliant across all query files (one parameterless `db()->query(...)` in `getPublishers()` and `listPendingAdminRequests()`, plus `SELECT 1` in `ping.php`).
3. **Envelope `{success, message, data}` with `camelCase`:** `PARTIALLY IMPLEMENTED`. `http.php` produces `{success, message, data}`, **but**:
   - `fail()` sets `data` to `[]` (JSON array), whereas the doc contract example shows `data: {}` (JSON object).
   - `register.php` duplicates `'message'` inside `data` (`data.message`).
   - Misplaced `reapply.php` returns HTML fatal error (`200 OK`) instead of JSON.
4. **Plain functions, no classes, `db()` singleton:** `PARTIALLY IMPLEMENTED`. Person 2 and Person 3 strictly follow `db()` and plain functions. Person 1 uses undefined `$pdo` parameter injection and strict PHP type hints (`PDO $pdo, string $username): ?array`), violating the project convention.
5. **Single-owner files:** Generally respected, though `frontend/src/shared/Session.jsx` (Person 3's directory per `README.md`) was edited by Person 1 in `659bb72`, and `frontend/src/catalog/api.js` & `OrderProcessingSystem_Schema.sql` were touched across merges.

---

## 7. Database Documentation

### 7.1 Live Server Verification (VERIFIED, read-only)

- **Server:** `10.4.32-MariaDB` (InnoDB, `utf8mb4_general_ci`, `character_set_database = utf8mb4`)
- **Case Sensitivity:** `lower_case_table_names = 1` (Windows XAMPP lowercases table names on disk; queries use PascalCase. Migrating to Linux with `lower_case_table_names = 0` would require consistent casing.)
- **SQL Mode:** `NO_ZERO_IN_DATE,NO_ZERO_DATE,NO_ENGINE_SUBSTITUTION` (**note:** `STRICT_TRANS_TABLES` is **not** enabled in this XAMPP MariaDB config — silent truncation/coercion is possible on out-of-range inserts unless PHP validates strictly).
- **Schema Match:** All 12 tables, all 11 FK rules, all 6 `CHECK` constraints, and all 5 triggers match `database/OrderProcessingSystem_Schema.sql` — including `Books.CoverImage VARCHAR(255) NULL`.

### 7.2 Schema-vs-Documentation Discrepancy

- `order_processing_system_complete_documentation.md` (ERD line 394 & SQL line 744) does **NOT** include `Books.CoverImage`.
- `frontend/INTEGRATION.md` line 38 explicitly states **"no database column (the schema cannot change)"** and mandates storing covers as `uploads/books/<isbn>.<jpg|png|webp>`.
- `database/OrderProcessingSystem_Schema.sql` line 63 **DOES** contain `CoverImage VARCHAR(255) NULL` (added independently in P2 commit `51d9aab` and P3 commit `4ee138c`), and the live DB table contains it.

### 7.3 Complete Table Reference (12 Tables, `database/OrderProcessingSystem_Schema.sql`)

All PKs/FKs create InnoDB indexes automatically. Storage engine is InnoDB; default charset on live DB is `utf8mb4`.

#### 1. `Users` (Owner: Person 1)
- **Purpose:** Registered Client and Admin accounts.
- **Columns:**
  - `UserID` `INT UNSIGNED` `NOT NULL` `AUTO_INCREMENT` **PK**
  - `Username` `VARCHAR(50)` `NOT NULL` **UNIQUE**
  - `PasswordHash` `VARCHAR(255)` `NOT NULL`
  - `FirstName` `VARCHAR(50)` `NOT NULL`
  - `LastName` `VARCHAR(50)` `NOT NULL`
  - `Email` `VARCHAR(120)` `NOT NULL` **UNIQUE**
  - `Phone` `VARCHAR(25)` `NOT NULL`
  - `ShippingAddress` `VARCHAR(255)` `NULL` (nullable for Admins; required by PHP for Clients)
  - `Role` `ENUM('Admin','Client')` `NOT NULL` `DEFAULT 'Client'`
  - `ProfileImage` `VARCHAR(255)` `NULL`
  - `CreatedAt` `TIMESTAMP` `NOT NULL` `DEFAULT CURRENT_TIMESTAMP`
- **Relationships:** Referenced by `Admin_Registration_Requests.ReviewedBy`, `Carts.UserID`, `Customer_Orders.CustomerID`.

#### 2. `System_Settings` (Owner: Person 1)
- **Purpose:** Key-value flags (currently `first_admin_created`).
- **Columns:** `SettingKey` `VARCHAR(100)` **PK**, `SettingValue` `VARCHAR(255)` `NOT NULL`.
- **Initial row inserted by schema:** `('first_admin_created', '0')`.

#### 3. `Admin_Registration_Requests` (Owner: Person 1)
- **Purpose:** Approval queue for all Admin accounts after the first Admin.
- **Columns:** `RequestID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `Username` `VARCHAR(50)` `NOT NULL` **UNIQUE**; `PasswordHash` `VARCHAR(255)` `NOT NULL`; `FirstName` `VARCHAR(50)` `NOT NULL`; `LastName` `VARCHAR(50)` `NOT NULL`; `Email` `VARCHAR(120)` `NOT NULL` **UNIQUE**; `Phone` `VARCHAR(25)` `NOT NULL`; `Status` `ENUM('Pending','Approved','Rejected')` `NOT NULL` `DEFAULT 'Pending'`; `ReviewedBy` `INT UNSIGNED` `NULL` **FK → `Users.UserID`** (`ON UPDATE CASCADE ON DELETE SET NULL`); `ReviewedAt` `DATETIME` `NULL`; `DecisionNote` `VARCHAR(500)` `NULL`; `CreatedAt` `TIMESTAMP` `NOT NULL` `DEFAULT CURRENT_TIMESTAMP`.
- **Note:** `Username` and `Email` are unique within this table, not cross-checked against `Users` at DB level.

#### 4. `Publishers` (Owner: Person 2)
- **Columns:** `PublisherID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `PublisherName` `VARCHAR(150)` `NOT NULL`; `Address` `VARCHAR(255)` `NOT NULL`; `Phone` `VARCHAR(25)` `NOT NULL`.

#### 5. `Authors` (Owner: Person 2)
- **Columns:** `AuthorID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `AuthorName` `VARCHAR(150)` `NOT NULL`.
- **Note:** No `UNIQUE` constraint on `AuthorName` — duplicate author rows are possible under concurrent `saveBookAuthors()`.

#### 6. `Books` (Owner: Person 2)
- **Columns:** `ISBN` `VARCHAR(20)` **PK**; `Title` `VARCHAR(200)` `NOT NULL` (**INDEX**); `PublisherID` `INT UNSIGNED` `NOT NULL` **FK → `Publishers.PublisherID`** (`ON UPDATE CASCADE ON DELETE RESTRICT`); `PublicationYear` `SMALLINT UNSIGNED` `NULL`; `Price` `DECIMAL(10,2)` `NOT NULL` `CHECK (Price > 0)`; `Category` `ENUM('Science','Art','Religion','History','Geography')` `NOT NULL` (**INDEX**); `StockQuantity` `INT` `NOT NULL` `DEFAULT 0` `CHECK (StockQuantity >= 0)`; `Threshold` `INT UNSIGNED` `NOT NULL` `DEFAULT 5`; `CoverImage` `VARCHAR(255)` `NULL` *(schema extension)*.

#### 7. `Book_Authors` (Owner: Person 2)
- **Columns:** `ISBN` `VARCHAR(20)` `NOT NULL` **FK → `Books.ISBN`** (`ON UPDATE CASCADE ON DELETE CASCADE`); `AuthorID` `INT UNSIGNED` `NOT NULL` **FK → `Authors.AuthorID`** (`ON UPDATE CASCADE ON DELETE RESTRICT`).
- **PK:** `(ISBN, AuthorID)`.

#### 8. `Publisher_Orders` (Owner: Person 2)
- **Columns:** `PublisherOrderID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `ISBN` `VARCHAR(20)` `NOT NULL` **FK → `Books.ISBN`** (`ON UPDATE CASCADE ON DELETE RESTRICT`); `Quantity` `INT UNSIGNED` `NOT NULL` `CHECK (Quantity > 0)`; `OrderDate` `DATETIME` `NOT NULL` `DEFAULT CURRENT_TIMESTAMP`; `Status` `ENUM('Pending','Confirmed')` `NOT NULL` `DEFAULT 'Pending'`; `ConfirmedAt` `DATETIME` `NULL`.

#### 9. `Carts` (Owner: Person 3)
- **Columns:** `CartID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `UserID` `INT UNSIGNED` `NOT NULL` **UNIQUE FK → `Users.UserID`** (`ON UPDATE CASCADE ON DELETE CASCADE`).

#### 10. `Cart_Items` (Owner: Person 3)
- **Columns:** `CartID` `INT UNSIGNED` `NOT NULL` **FK → `Carts.CartID`** (`ON UPDATE CASCADE ON DELETE CASCADE`); `ISBN` `VARCHAR(20)` `NOT NULL` **FK → `Books.ISBN`** (`ON UPDATE CASCADE ON DELETE RESTRICT`); `Quantity` `INT UNSIGNED` `NOT NULL` `CHECK (Quantity > 0)`.
- **PK:** `(CartID, ISBN)`.

#### 11. `Customer_Orders` (Owner: Person 3)
- **Columns:** `OrderID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `CustomerID` `INT UNSIGNED` `NOT NULL` **FK → `Users.UserID`** (`ON UPDATE CASCADE ON DELETE RESTRICT`); `OrderDate` `DATETIME` `NOT NULL` `DEFAULT CURRENT_TIMESTAMP`; `ShippingAddress` `VARCHAR(255)` `NOT NULL` *(snapshot)*.

#### 12. `Order_Items` (Owner: Person 3)
- **Columns:** `OrderItemID` `INT UNSIGNED` `AUTO_INCREMENT` **PK**; `OrderID` `INT UNSIGNED` `NOT NULL` **FK → `Customer_Orders.OrderID`** (`ON UPDATE CASCADE ON DELETE CASCADE`); `ISBN` `VARCHAR(20)` `NOT NULL` **FK → `Books.ISBN`** (`ON UPDATE CASCADE ON DELETE RESTRICT`); `Quantity` `INT UNSIGNED` `NOT NULL` `CHECK (Quantity > 0)`; `UnitPrice` `DECIMAL(10,2)` `NOT NULL` `CHECK (UnitPrice >= 0)` *(price snapshot)*.
- **UNIQUE:** `(OrderID, ISBN)`.

### 7.4 Foreign Key Integrity Matrix (All `VERIFIED` on live DB & SQL file)

All 11 FKs use `ON UPDATE CASCADE`. `ON DELETE` rules:
- `SET NULL`: `Admin_Registration_Requests.ReviewedBy`
- `CASCADE`: `Book_Authors.ISBN`, `Carts.UserID`, `Cart_Items.CartID`, `Order_Items.OrderID`
- `RESTRICT`: `Books.PublisherID`, `Book_Authors.AuthorID`, `Publisher_Orders.ISBN`, `Cart_Items.ISBN`, `Customer_Orders.CustomerID`, `Order_Items.ISBN`

### 7.5 Triggers (5 Total, All `VERIFIED` Installed on Live DB)

| Trigger | Timing / Event / Table | Behavior |
| :--- | :--- | :--- |
| `trg_books_no_negative_stock` | `BEFORE UPDATE` on `Books` | Raises `SQLSTATE '45000'` if `NEW.StockQuantity < 0`. |
| `trg_books_create_replenishment` | `AFTER UPDATE` on `Books` | Inserts `Publisher_Orders (ISBN, Quantity=10)` if `OLD.StockQuantity > OLD.Threshold AND NEW.StockQuantity < NEW.Threshold`. *(Note: crossing above→equal does NOT trigger; crossing equal→below does NOT trigger.)* |
| `trg_publisher_order_confirmed` | `AFTER UPDATE` on `Publisher_Orders` | If `OLD.Status = 'Pending' AND NEW.Status = 'Confirmed'`, adds `NEW.Quantity` to `Books.StockQuantity`. |
| `trg_admin_req_reviewer_is_admin_ins` | `BEFORE INSERT` on `Admin_Registration_Requests` | Rejects non-`NULL` `ReviewedBy` unless referencing a `Users` row with `Role = 'Admin'`. |
| `trg_admin_req_reviewer_is_admin_upd` | `BEFORE UPDATE` on `Admin_Registration_Requests` | Rejects changed non-`NULL` `ReviewedBy` unless referencing a `Users` row with `Role = 'Admin'`. |

No views, stored procedures, or stored functions exist in the schema (`VERIFIED`).

### 7.6 Data Integrity, Concurrency & Precision Analysis

- **Transactions & Locking:** Used in `createFirstAdminIfOpen`, `decideAdminRequest` (`FOR UPDATE`), `profile/update.php`, `createBook`/`updateBook`, and `checkout.php` (`SELECT ... FOR UPDATE`). Missing transaction in `cart/add.php` (read-modify-write race) and missing `try/catch` rollback in `books.php` (`createBook`/`updateBook`).
- **Deadlock Handling:** `checkout.php` locks rows ordered by `Books.Title, Books.ISBN` instead of `Books.ISBN` alone; MySQL deadlock (`1213`) returns `500` without retry.
- **Monetary Precision:** DB uses `DECIMAL(10,2)` (`Books.Price`, `Order_Items.UnitPrice`). However, PHP computes line totals & order totals with IEEE 754 `float` + `round(..., 2)` instead of integer cents.
- **Cart & Order Snapshots:** `Customer_Orders.ShippingAddress` and `Order_Items.UnitPrice` snapshot purchase-time values. Order total is derived dynamically, never stored. Card numbers/expiry are never stored.

### 7.7 Seed Files & Live Database Contents

#### Seed file on disk: `database/seeds/01_users.sql` (`VERIFIED`)
- **Purpose:** Inserts 2 Admins (`admin_one`, `admin_two`), 8 Clients (`client_01`..`client_08`), sets `first_admin_created = '1'`, inserts 3 `Admin_Registration_Requests` (`pending_adm`, `rejected_adm`, `approved_adm`).
- **Idempotency:** **NO** — plain `INSERT INTO`; fails on re-run due to `UNIQUE` constraints.
- **Schema match:** Matches `Users`, `System_Settings`, `Admin_Registration_Requests`.
- **Defects discovered:**
  1. **Password hash mismatch (`VERIFIED`):** The bcrypt hash on line 2 does **not** verify against the dev password documented in line 1; it instead matches a widely known Laravel factory placeholder string (exact values intentionally redacted).
  2. **Hardcoded `ReviewedBy = 1`:** Assumes `admin_one` received `UserID = 1` (only true on a fresh empty DB).
  3. **Orphan `approved_adm`:** Inserted with `Status = 'Approved'` without a matching `Users` row, so that account cannot sign in.
- **Missing seed files (`NOT IMPLEMENTED`):** No SQL seed files exist for `Publishers`, `Authors`, `Books`, `Book_Authors`, `Publisher_Orders`, `Customer_Orders`, or `Order_Items`. In particular, there is no rich historical order seed demonstrating: multi-customer distribution, all 5 book categories, historical `UnitPrice` differences (same book sold at different prices), or 5-report demo coverage.

#### Live local MariaDB state (non-PII metadata `VERIFIED`, read-only)
- **Not** populated from `01_users.sql`; contains Person 3's test fixture baseline:
  - `Users`: `3` (`1` Admin, `2` Clients)
  - `System_Settings`: `1` (`first_admin_created = '0'` — **inconsistent** with 1 existing Admin row!)
  - `Admin_Registration_Requests`: `0`
  - `Publishers`: `1`, `Authors`: `0`, `Book_Authors`: `0`, `Publisher_Orders`: `0`
  - `Books`: `6` (`Science: 2, Art: 1, Religion: 1, History: 1, Geography: 1`; `0` with `CoverImage`)
  - `Carts`: `2`, `Cart_Items`: `1`
  - `Customer_Orders`: `4` (dates `2026-07-22 19:18:07` to `2026-12-19 19:18:07`)
  - `Order_Items`: `5` (`distinct_prices = 1` for every sold ISBN `9780000000001`–`004`, `006` — no historical price-change demo yet)

---

## 8. Backend Documentation

Every PHP file under `backend/` (38 files total) was read and syntax-checked via `php -l`.

### 8.1 Config & Core Layer

| File | Responsibility & Functions | Issues / Notes |
| :--- | :--- | :--- |
| `backend/config/database.php` | `db()` — static PDO singleton connecting to `mysql:host=localhost;dbname=OrderProcessingSystem;charset=utf8mb4` as `root` with empty password; `ERRMODE_EXCEPTION`, `FETCH_ASSOC`, `EMULATE_PREPARES = false`. | Hardcoded local XAMPP credentials (acceptable for course dev only; no env config). |
| `backend/core/bootstrap.php` | `ini_set('display_errors', 0)`, requires `database.php`, `http.php`, `auth.php`, calls `session_start()`, sets JSON `Content-Type`, registers global exception handler (`error_log` + `fail('Server error', 500)`). | No CORS headers (relies on Vite proxy). No `session_set_cookie_params` (`HttpOnly`, `SameSite`, `Secure`). Starts PHP session even on `ping.php` and unauthenticated `401` responses. |
| `backend/core/http.php` | `send($success,$message,$data,$status)`, `ok($data=[],$message='Done')`, `fail($message,$status=400)`, `requireMethod($method)`, `jsonInput()`. | `fail()` returns `data: []` instead of `{}`. `jsonInput()` does not guarantee an array if client posts a JSON scalar (e.g. `"abc"` or `123`). |
| `backend/core/auth.php` | `requireLogin()`, `requireClient()`, `requireAdmin()`. | Lines 15 & 26 read `$_SESSION['role']` without `?? ''` (warning if missing). Does not check `Users` table for deleted users / role changes (cart/checkout work around this with duplicated checks). |
| `backend/api/ping.php` | Executes `SELECT 1` and returns `ok(['status'=>'alive'])`. | Unauthenticated health check (`VERIFIED` HTTP `200`). Starts session unnecessarily. |

### 8.2 Query Layer (`backend/queries/*.php`)

| File | Functions Defined | DB / Security / Quality Findings |
| :--- | :--- | :--- |
| `backend/queries/users.php` | Lines 1–266: `findUserByUsername`, `findUserById`, `usernameOrEmailTaken`, `createClient`, `createFirstAdminIfOpen`, `createAdminRequest`, `findAdminRequestByUsername`, `listPendingAdminRequests`, `decideAdminRequest`, `reapplyAdminRequest`, `updateUserProfile`, `setProfileImage`. | **P0 BROKEN:** Lines 267–1134 contain raw pasted Markdown (` ```[cite: 12, 17, 26]`, headings, PHP/SQL/HTTP/JSX snippets) → **PHP Parse error line 267**. Also passes `PDO $pdo` everywhere instead of `db()`. `decideAdminRequest()` lines 197–200 checks `if ($createdUserId === $reviewerId)` *after* inserting a new auto-increment row (impossible condition). Uses strict PHP type hints unlike repo style. `findUserById()` correctly omits `PasswordHash`. |
| `backend/queries/books.php` | `bookSelect`, `showBook`, `searchBooks`, `getBook`, `bookExists`, `publisherExists`, `createBook`, `updateBook`, `saveBookAuthors`. | Prepared statements throughout; `GROUP_CONCAT` correlated subquery prevents duplicate rows on multi-author books. `showBook()` casts numerics properly (`int`/`float`) and outputs `coverUrl = '/' . $row['coverImage']`. **Issues:** `createBook()`/`updateBook()` lack `try/catch` rollback; `updateBook()` does not return/delete old cover file; `searchBooks()` does not escape `%`/`_` LIKE wildcards; `saveBookAuthors()` can create duplicate `Authors` under race (no unique constraint). |
| `backend/queries/publishers.php` | `getPublishers`, `getPublisher`, `addPublisher`, `updatePublisher`. | Clean prepared SQL. `publisherId` is returned directly from MariaDB as `int` only when emulated prepares are off (`VERIFIED` via `EMULATE_PREPARES = false`), though explicit `(int)` cast would match other modules. |
| `backend/queries/publisherOrders.php` | `getPublisherOrders`, `getPublisherOrder`, `confirmPublisherOrder`, `showPublisherOrder`. | Clean. `confirmPublisherOrder()` atomically guards `WHERE PublisherOrderID = ? AND Status = 'Pending'`, firing `trg_publisher_order_confirmed` once. Unknown/non-pending status returns `null` (caller collapses both to `400`). |
| `backend/queries/cart.php` | `parseCartInt`, `getCartUserRole`, `createCartIfMissing`, `findCartId`, `getCartId`, `getCartItems`, `getCartBook`, `getCartQuantity`, `insertCartItem`, `updateCartItemQuantity`, `deleteCartItem`, `clearCart`, `clearCartForUser`. | Clean, strict integer parsing, duplicate-key-only race catch (`23000`/`1062`), explicit user existence & `Client` role checks. `clearCartForUser()` calls `getCartId()`, which creates a `Carts` row if absent just to delete nothing on logout, and throws uncaught `RuntimeException` if session user is deleted. |
| `backend/queries/orders.php` | `getClientShippingAddress`, `lockBookRow`, `insertCustomerOrder`, `insertOrderItem`, `reduceBookStock`, `getOrderDate`, `getClientOrders`, `getClientOrder`, `getClientOrderItems`. | Clean prepared statements; `FOR UPDATE` row lock; `CustomerID` scoping in `getClientOrder`; deterministic `ORDER BY OrderDate DESC, OrderID DESC` and `ORDER BY Title, ISBN`. |
| `backend/queries/adminOrders.php` | None (`<?php` only, 7 bytes). | `NOT IMPLEMENTED` (Person 4). |
| `backend/queries/reports.php` | None (`<?php` only, 7 bytes). | `NOT IMPLEMENTED` (Person 4). |

### 8.3 API Endpoints (`backend/api/**/*.php`)

- **Person 1 (`auth`, `profile`, `admin-requests`):** All 10 files pass `php -l` individually, **but every single one fails at runtime** because of `users.php` parse error and/or missing symbols:
  - Undefined `$pdo` variable: `login.php`, `me.php`, `register.php`, `request-status.php`, misplaced `reapply.php`, `profile/view.php`, `profile/update.php`, `admin-requests/list.php`, `admin-requests/decide.php`.
  - Undefined helper functions (16 total): `requestInput`, `cleanAddress`, `cleanEmail`, `cleanEnum`, `cleanInt`, `cleanName`, `cleanPassword`, `cleanPhone`, `cleanText`, `cleanUsername`, `currentRole`, `currentUserId`, `deleteFileQuietly`, `loginSession`, `logoutSession`, `saveUploadedImage`.
  - `register.php`: missing `usernameOrEmailTaken()` check on subsequent Admin branch (lines 79–82); uncaught `RuntimeException` from `createFirstAdminIfOpen` (409→500); duplicates `'message'` inside `data`.
  - `login.php`: returns HTTP `403` for invalid credentials instead of `401` (likely to dodge frontend `401` `session-expired` event, see Section 10).
  - `logout.php`: does not guard `clearCartForUser($userId)` against stale session `RuntimeException` (would return `500` without destroying session).
  - `decide.php`: uncaught `RuntimeException` (`404`/`409`/`403` → `500`).
  - `profile/update.php`: does not catch `1062` duplicate email race inside transaction (`500` instead of `409`).
  - `auth/backend/api/auth/reapply.php`: **misplaced directory**; `require_once __DIR__ . '/../../core/bootstrap.php'` fails with HTML fatal error (`HTTP 200`) exposing Windows disk path; uncaught `RuntimeException` (`409`→`500`) if moved.
- **Person 2 (`books`, `publishers`, `publisher-orders`):**
  - `books/bookInput.php`: shared helper (not an API route; reachable over HTTP though outputs nothing). `readBook()`, `readAuthors()`, `saveCover()`. Issues: `move_uploaded_file` return value unchecked; non-`UPLOAD_ERR_OK` errors all report "2 MB or smaller"; `mime_content_type` called without `is_uploaded_file` check; saves `'uploads/books/book-' . bin2hex(random_bytes(8)) . '.' . $ext` (conflicts with `INTEGRATION.md` & Person 3); `$input['publisherId']` uses loose `(int)` cast; no `try/catch` cleanup if DB insert fails after `saveCover()`. Note: because `bookInput.php` lives inside `backend/api/books/`, an HTTP client can request it directly (currently inert because it only defines functions).
  - `books/search.php`: `GET`, `requireLogin()`. Passes raw `$_GET` to `searchBooks()` — no max length, ASCII, enum, year, or price validation.
  - `books/detail.php`: `GET`, `requireLogin()`. No `^\d{13}$` validation before querying.
  - `books/create.php` / `update.php`: `POST`, `requireAdmin()`. Clean thin handlers; `create.php` returns `400` on duplicate ISBN (could be `409`). No orphan cover cleanup on DB failure/update.
  - `publishers/list.php`: `GET`, `requireAdmin()`. Clean.
  - `publishers/save.php`: `POST`, `requireAdmin()`. Uses loose `(int) ($input['publisherId'] ?? 0)` and omits `is_array($input)` guard. Negative `publisherId` passes truthy check and returns `404`.
  - `publisher-orders/list.php`: `GET`, `requireAdmin()`. Ignores invalid `status` silently (returns all orders).
  - `publisher-orders/confirm.php`: `POST`, `requireAdmin()`. Loose `(int)` cast, no `is_array($input)` guard, collapses missing (`404`) and already-confirmed (`409`) to `400`.
- **Person 3 (`cart`, `orders`):** Detailed line-by-line review in **Section 13**.
- **Person 4 (`admin/orders`, `reports`):** `NOT IMPLEMENTED`.

---

## 9. Frontend Documentation

### 9.1 Entry, Routing & Layout (`VERIFIED`)

- `frontend/src/main.jsx` loads Bootstrap CSS, `shared/theme.css`, `shared/motion.css`, mounts `<BrowserRouter><App /></BrowserRouter>`.
- `frontend/src/app/App.jsx` merges routes from `auth/routes.jsx`, `catalog/routes.jsx`, `shopping/routes.jsx`, `admin/routes.jsx`; wraps in `<SessionProvider><ToastProvider>` + persistent `<CoverDefs />` and `<Space />` background canvas.
- `frontend/src/app/Shell.jsx` renders desktop sidebar + mobile focus-trapped drawer (`CLIENT_LINKS` vs `ADMIN_LINKS`), active-route indicator, top loading bar (`api-loading` event), cart badge (`cart-changed` event + initial `viewCart()` call for Clients), user avatar (`/uploads/${user.profileImage}`), and sign-out button.
- `frontend/src/app/NotFound.jsx` provides catch-all `*` fallback.
- `frontend/vite.config.js` proxies `/api` → `http://localhost/OrderProcessingSystem/backend/api` and `/uploads` → `http://localhost/OrderProcessingSystem/uploads` (port `5173`).

### 9.2 Route & Page Inventory

| Route | Allowed Roles | Component | Data Source / API Calls | Status / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Any | `HomeRedirect` | `useSession()` | Redirects `/books` or `/auth` |
| `/auth` | Public | `AuthPage`, `SignInForm`, `SignUpForm`, `AdminRequestStatus` | `auth/api.js` (LIVE) | Complete UI; blocked by P1 backend; `reapply` URL 404 |
| `/profile` | `Client`, `Admin` | `Profile` | `getProfile`, `updateProfile` (LIVE) | Passes unused `user?.role` 2nd arg; doesn't revoke blob URL after save |
| `/admin/requests` | `Admin` | `AdminRequests` | `listAdminRequests`, `decideAdminRequest` (LIVE) | Complete UI; blocked by P1 backend |
| `/books` | `Client`, `Admin` | `BookSearch`, `BookCard`, `BookDrawer`, `CategoryTabs` | `searchBooks`, `addToCart` (LIVE) | Complete UI; dead mock branch inside `catalog/api.js` |
| `/admin/books/new`, `/admin/books/:isbn/edit` | `Admin` | `BookForm`, `bookFormRules`, `BookCoverInput` | `listPublishers`, `getBookByIsbn`, `saveBook` (LIVE) | Uses `FormData` with `authors[]` + `cover` when file picked, JSON otherwise |
| `/admin/publishers` | `Admin` | `Publishers` | `listPublishers`, `savePublisher` (LIVE) | Complete UI |
| `/admin/publisher-orders` | `Admin` | `PublisherOrders` | `listPublisherOrders`, `confirmPublisherOrder` (LIVE) | Tabs: `Pending` / `All` |
| `/cart` | `Client` | `Cart` | `viewCart`, `updateCartItem`, `removeCartItem` (LIVE) | **Issue:** 200 ms `setTimeout` before `removeCartItem` cancels if unmounted early |
| `/checkout` | `Client` | `Checkout` | `viewCart`, `getProfile('Client')`, `checkoutOrder` (LIVE) | Clears card fields on unmount/finally; caps card to **16 digits** (rejects 13–15/19); passes unused router `state: { order }` |
| `/order-confirmation/:orderId` | `Client` | `OrderConfirmation` | `getMyOrder(orderId)` (LIVE) | Fetches own data (refresh-safe!); no `onRetry`, doesn't reset `loading` on `orderId` change |
| `/orders` | `Client` | `MyOrders` | `getMyOrders` (LIVE) | Complete UI |
| `/orders/:orderId` | `Client` | `OrderDetails` | `getMyOrder(orderId)` (LIVE) | Fetches own data; no `onRetry`, doesn't reset `loading` on `orderId` change |
| `/admin/customers` | `Admin` | `Customers` | `searchCustomers` (**MOCK**) | `admin/api.js` has `useMocks = true` |
| `/admin/customers/:userId` | `Admin` | `CustomerOrders` | `getCustomerOrders` (**MOCK**) | Same |
| `/admin/orders/:orderId` | `Admin` | `AdminOrderDetails` | `getAdminOrderDetail` (**MOCK**) | Same |
| `/admin/reports` | `Admin` | `Reports` + 5 report components | `admin/api.js` (**MOCK**) | `BookOrdersReport` defaults ISBN to mock `'9780345539434'`; `SalesReport` defaults `2026-12-01`..`2026-12-31` |

### 9.3 Shared Modules & Design System

- `shared/api.js`: `fetch(url, options)` wrapper (GET when `body === undefined`, POST JSON or `FormData` otherwise); dispatches `api-loading` and `session-expired` (on any HTTP `401`). **Missing `credentials: 'include'`** (works under same-origin Vite proxy; breaks cross-origin).
- `shared/validation.js`: Comprehensive ASCII-only sanitizers & validators (297 lines). Note `LIMITS.cardDigits: 16` vs backend `13–19`.
- `shared/Session.jsx`, `shared/RequireRole.jsx`: Session context + route guard (see Section 10).
- `shared/Book3D.jsx`, `shared/BookCover.jsx`, `shared/CategoryBook.jsx`, `shared/coverMarks.jsx`: 3D CSS book jackets with cover-image fallback.
- `shared/Toast.jsx`, `shared/Dialog.jsx`, `shared/Drawer.jsx`, `shared/Field.jsx`, `shared/Button.jsx`, `shared/Chip.jsx`, `shared/DataState.jsx`, `shared/PageHeader.jsx`, `shared/OrderLines.jsx`, `shared/CountUp.jsx`, `shared/FlyToCart.jsx`, `shared/useHintFlash.js`, `shared/format.js`, `shared/categories.js`, `shared/Icon.jsx`, `shared/motion.js`.
- `shared/space/`: `Space.jsx`, `Galaxy.jsx`, `Starfield.jsx`, `galaxyLayers.js`, `galaxyModel.js`, `Space.css` — canvas-2D starfield & barred spiral galaxy respecting `prefers-reduced-motion`. Plus **4 zero-byte unused files** (`galaxyFallback.js`, `galaxyShaders.js`, `galaxyStars.js`, `galaxyWebGL.js`).

### 9.4 Mock Residue & Dead Code (`VERIFIED` via repository search)

- `frontend/src/admin/api.js` — `useMocks = true`; imports `mockBooks`, `mockPublisherOrders` from `../catalog/mocks`.
- `frontend/src/catalog/api.js` — `useMocks = false`, but still imports `delay, mockBooks, mockPublisherOrders, mockPublishers` and retains dead mock branches + `unpackBookPayload()`.
- `frontend/src/auth/mocks.js` — unused by live app; still imported only by `frontend/src/shopping/mocks.js`.
- `frontend/src/shopping/mocks.js` — completely unreferenced by any active file.
- `frontend/src/shared/categories.js` — exports alias `CATEGORY_LIST = CATEGORIES` (both used across components).
- `frontend/scripts/fetch-space-assets.mjs` — orphaned 294-line script referencing uninstalled `sharp`; reintroduced by merge `a698ad7`.

---

## 10. Authentication and Session Architecture

### 10.1 End-to-End Lifecycle (`VERIFIED`)

1. **Login (`SignInForm.jsx` → `POST /api/auth/login.php`):** Sends `{accountType, username, password}`. `login.php` validates inputs, queries `findUserByUsername($pdo, $username)`, verifies password against real hash or dummy bcrypt hash, checks `$user['Role'] === $accountType`, calls missing `loginSession($userId, $user['Role'])`, returns `{userId, role, firstName, lastName, profileImage}` (never `PasswordHash`). Invalid login returns **`403`** (not `401`). **Currently fails with HTTP `500`** due to `users.php` parse error.
2. **Session Creation & Persistence (`bootstrap.php`):** Calls `session_start()` with PHP defaults → `Set-Cookie: PHPSESSID=...; path=/` (**verified live** — lacks `HttpOnly`, `SameSite`, `Secure`). Whether `session_regenerate_id(true)` is called inside `loginSession()` is **`UNKNOWN`** because `loginSession()` is not defined anywhere in the repository!
3. **Current-User Check (`Session.jsx` → `GET /api/auth/me.php`):** On mount, `SessionProvider` reads `sessionStorage['alexbook_user']` synchronously as initial `user` state, then calls `getCurrentUser()`.
   - **Defect A:** No `hydrating` / `loading` state. If `sessionStorage` is empty while a valid PHP session cookie exists, `RequireRole` immediately redirects to `/auth` before `me.php` resolves.
   - **Defect B:** `.catch(() => {})` in `Session.jsx:93` silently swallows errors (including current HTTP `500`), leaving stale `sessionStorage` users looking signed in.
   - **Defect C:** `shared/api.js:26` dispatches `'session-expired'` on **every** HTTP `401`. Even an unauthenticated visitor loading `/auth` triggers `me.php` → `401` → `session-expired` → `navigate('/auth', { replace: true })` (currently `me.php` throws `500`, masking this loop until P1 is fixed).
   - **Defect D:** `Shell.jsx:50-54` fetches `viewCart()` when `user?.role === 'Client'` without resetting `cartCount` to `0` when role changes to non-Client (relying solely on `Session.signOut` event).
4. **Logout (`Shell.jsx:108-112` → `POST /api/auth/logout.php`):** Calls `logoutUser().catch(() => {})`, then `signOut()` (clears `sessionStorage`, dispatches `user-signed-out` and `cart-changed`), navigates to `/auth`. Backend `logout.php` attempts `clearCartForUser($userId)` then `logoutSession()`. **Currently broken** (parse/missing helpers, plus unguarded `clearCartForUser` throws on deleted users before `logoutSession` runs).
5. **Authorization (`core/auth.php`):** `requireLogin()` checks `empty($_SESSION['userId'])` (`401`). `requireClient()`/`requireAdmin()` check `$_SESSION['role']` (`403`). **Mismatch:** `$_SESSION['role']` unchecked for existence; DB role re-check only done in Person 3's cart/checkout endpoints (not in `my-orders.php`, Person 2, or `auth/me.php` except existence check in `me.php`/`profile/*`).
6. **Frontend Route Guards (`RequireRole.jsx`):** Redirects unauthenticated users to `/auth` and wrong-role users to `/books`. Purely UX convenience — backend remains sole security authority.
7. **Sensitive Data Exposure Check (`VERIFIED`):** `findUserById()`, `login.php`, `me.php`, `profile/view.php`, `profile/update.php`, `listPendingAdminRequests()` do **not** return `PasswordHash`.

---

## 11. API Reference

All endpoints live under `/OrderProcessingSystem/backend/api/` (proxied as `/api/` by Vite). All JSON endpoints return `{success: bool, message: string, data: object|array}`. (`fail()` currently returns `data: []`.)

| Endpoint | Method | Auth | Role | Input | Success `data` | Error Responses | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/ping.php` | GET | No | Any | None | `{status:"alive"}` | 500 | `VERIFIED` (live `200`) |
| `/api/auth/register.php` | POST | No | Any | JSON: `accountType`, `username`, `password`, `firstName`, `lastName`, `email`, `phone`, `shippingAddress` (Client) | Client/1st Admin: `{user:{...}, message}`; later Admin: `{status:"Pending", decisionNote:"", message}` | 400/405/409/500 | **BROKEN** (P1) |
| `/api/auth/login.php` | POST | No | Any | JSON: `accountType`, `username`, `password` | `{userId, role, firstName, lastName, profileImage}` | 400/403 (bad creds)/405/500 | **BROKEN** (P1) |
| `/api/auth/logout.php` | POST | Optional | Any | `{}` | `[]` | 405/500 (if stale user) | **BROKEN** (P1) |
| `/api/auth/me.php` | GET | Yes | Any | None | `{userId, role, firstName, lastName, profileImage}` | 401/405/500 | **BROKEN** (live `500`) |
| `/api/auth/request-status.php` | POST | No | Any | JSON: `username`, `password` | `{status, decisionNote}` | 400/403/405/500 | **BROKEN** (P1) |
| `/api/auth/reapply.php` | POST | No | Any | JSON: `username`, `password` | `{status:"Pending"}` | 400/403/405/409/500 | **BROKEN** (live `404` — misplaced file!) |
| `/api/profile/view.php` | GET | Yes | Any | None | `{userId, username, role, firstName, lastName, email, phone, shippingAddress, profileImage}` | 401/405/500 | **BROKEN** (P1) |
| `/api/profile/update.php` | POST | Yes | Any | JSON or `FormData` (`firstName`, `lastName`, `email`, `phone`, `shippingAddress`, optional `password`, optional `profileImage`) | Updated profile object | 400/401/405/409/500 | **BROKEN** (P1) |
| `/api/admin-requests/list.php` | GET | Yes | Admin | None | `[{requestId, username, firstName, lastName, email, phone, status, decisionNote, createdAt}]` | 401/403/405/500 | **BROKEN** (P1) |
| `/api/admin-requests/decide.php` | POST | Yes | Admin | JSON: `requestId`, `decision` (`Approved`/`Rejected`), optional `decisionNote` | `{requestId, status, decisionNote, createdUserId}` | 400/401/403/404/405/409/500 | **BROKEN** (P1) |
| `/api/books/search.php` | GET | Yes | Any | Query: optional `isbn`, `title`, `author`, `publisher`, `category`, `publicationYear`, `price` | `[{isbn, title, authors[], publisherId, publisherName, publicationYear, price, category, stockQuantity, threshold, coverUrl}]` | 401 (live verified)/405/500 | `IMPLEMENTED` (weak filter validation) |
| `/api/books/detail.php` | GET | Yes | Any | Query: `isbn` | Book object | 401/404/405/500 | `IMPLEMENTED` (no ISBN format check) |
| `/api/books/create.php` | POST | Yes | Admin | JSON or `FormData` (`isbn`, `title`, `publisherId`, optional `publicationYear`, `price`, `category`, `stockQuantity`, `threshold`, `authors[]`, optional `cover`) | Book object | 400/401/403/405/500 | `IMPLEMENTED` (400 vs 409 dup ISBN) |
| `/api/books/update.php` | POST | Yes | Admin | Same as `create.php` | Book object | 400/401/403/404/405/500 | `IMPLEMENTED` |
| `/api/publishers/list.php` | GET | Yes | Admin | None | `[{publisherId, publisherName, address, phone}]` | 401/403/405/500 | `IMPLEMENTED` |
| `/api/publishers/save.php` | POST | Yes | Admin | JSON: optional `publisherId`, `publisherName`, `address`, `phone` | Publisher object | 400/401/403/404/405/500 | `IMPLEMENTED` |
| `/api/publisher-orders/list.php` | GET | Yes | Admin | Query: optional `status` (`Pending`/`Confirmed`) | `[{publisherOrderId, isbn, quantity, orderDate, status, confirmedAt}]` | 401/403/405/500 | `IMPLEMENTED` |
| `/api/publisher-orders/confirm.php` | POST | Yes | Admin | JSON: `publisherOrderId` | Publisher order object | 400/401/403/405/500 | `IMPLEMENTED` (400 vs 404/409) |
| `/api/cart/view.php` | GET | Yes | Client | None | `{items:[{isbn, title, category, coverUrl, unitPrice, quantity, stockQuantity, lineTotal}], totalAmount}` | 401 (live verified)/403/405/500 | `IMPLEMENTED` (**double `/uploads/` bug**) |
| `/api/cart/add.php` | POST | Yes | Client | JSON: `isbn`, `quantity` (strict int 1–100000) | `[]` | 400/401/403/404/405/409/500 | `IMPLEMENTED` (no add lock) |
| `/api/cart/update.php` | POST | Yes | Client | JSON: `isbn`, `quantity` (strict int 1–100000) | `[]` | 400/401/403/404/405/409/500 | `IMPLEMENTED` |
| `/api/cart/remove.php` | POST | Yes | Client | JSON: `isbn` | `[]` | 400/401/403/405/500 | `IMPLEMENTED` (idempotent) |
| `/api/orders/checkout.php` | POST | Yes | Client | JSON: `cardNumber`, `expiry` (`MM/YY`) | `{orderId, customerId, orderDate, totalAmount}` | 400/401/403/405/409/500 | `IMPLEMENTED` |
| `/api/orders/my-orders.php` | GET | Yes | Client | Query: optional `orderId` (strict positive int) | `[{orderId, customerId, orderDate, shippingAddress, totalAmount, items:[{isbn, title, category, coverUrl, quantity, unitPrice, lineTotal}]}]` | 400/401/403/404/405/500 | `IMPLEMENTED` (**double `/uploads/` bug**) |
| `/api/admin/orders/customers.php` | GET | Yes | Admin | Query: optional `q` | *Expected by `admin/api.js`* | — | `NOT IMPLEMENTED` |
| `/api/admin/orders/customer-orders.php` | GET | Yes | Admin | Query: `userId` | *Expected by `admin/api.js`* | — | `NOT IMPLEMENTED` |
| `/api/admin/orders/detail.php` | GET | Yes | Admin | Query: `orderId` | *Expected by `admin/api.js`* | — | `NOT IMPLEMENTED` |
| `/api/reports/sales.php` | GET | Yes | Admin | Query: `start`, `end` | *Expected `{totalCopies, totalPrice}`* | — | `NOT IMPLEMENTED` |
| `/api/reports/top-customers.php` | GET | Yes | Admin | None | *Expected top 5 array* | — | `NOT IMPLEMENTED` |
| `/api/reports/top-books.php` | GET | Yes | Admin | Query: `category` | *Expected top 3 array* | — | `NOT IMPLEMENTED` |
| `/api/reports/book-orders.php` | GET | Yes | Admin | Query: `isbn` | *Expected `{isbn, title, orderCount}` or `null`* | — | `NOT IMPLEMENTED` |
| `/api/reports/pending-orders.php` | GET | Yes | Admin | None | *Expected pending array* | — | `NOT IMPLEMENTED` |

### Notable Contract Mismatches (`VERIFIED`)

1. `/api/auth/reapply.php` missing at expected URL (exists inside `backend/api/auth/backend/api/auth/`).
2. `coverUrl`: P2 produces `'/uploads/books/...'`, P3 produces `'/uploads/uploads/books/...'`, `INTEGRATION.md` documents `uploads/books/<isbn>.<ext>` without DB column.
3. `register.php` includes extra `data.message` field alongside top-level `message`.
4. `fail()` returns `data: []` instead of `data: {}`.
5. `login.php` returns `403` on bad credentials instead of `401`.
6. Card length: Frontend `LIMITS.cardDigits = 16` vs backend `13–19`.
7. `orderDate`: Doc example line 249 shows `YYYY-MM-DD`; actual APIs & tests use `YYYY-MM-DD HH:MM:SS` (UI formats to date).

---

## 12. Person Ownership Matrix

Based on `README.md`, `order_processing_system_complete_documentation.md`, and **verified Git author history**:

| Person | Responsibility | Key Files (Actual Evidence) | Current Status | Dependencies | Known Issues |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Person 1** (`Mohamed Abdelmonem`) | Users, Auth, Profile, Admin Requests, shared session/DB expectations | `backend/api/{auth,profile,admin-requests}/*`, `backend/queries/users.php`, `database/seeds/01_users.sql`, `frontend/src/auth/*`, plus edited `frontend/src/shared/Session.jsx` (`659bb72`) | **BROKEN** (backend); UI complete | Calls P3 `clearCartForUser()` in `logout.php`; shared `core/bootstrap.php`, `core/auth.php`, `core/http.php` | Parse error in `users.php`, 17 missing symbols, misplaced `reapply.php`, seed hash mismatch, unguarded `logout.php`, missing `usernameOrEmailTaken` check for later Admin requests, `403` on bad login, uncaught `RuntimeException`s |
| **Person 2** (`Abdelrahman Mohamed`) | Books, Publishers, Authors, Publisher Orders, 3 inventory triggers | `backend/api/{books,publishers,publisher-orders}/*`, `backend/queries/{books,publishers,publisherOrders}.php`, `frontend/src/catalog/*`, `uploads/books/.gitkeep`, `.gitignore` | **IMPLEMENTED** (backend & UI; `useMocks = false`) | Needs P1 login; P3 reads `Books.CoverImage` | `CoverImage` prefix conflict with P3, missing search/detail validation, `move_uploaded_file` unchecked, orphan cover files on update/error, dead mocks in `catalog/api.js`, dropped `catalog` rows in `INTEGRATION.md` |
| **Person 3** (`PolaNasser13`) | Cart, Checkout, Customer Orders, integration shell/shared UI, tests | `backend/api/{cart,orders}/*`, `backend/queries/{cart,orders}.php`, `frontend/src/{shopping,app,shared}/*`, `tests/http/p3_cart_orders.http`, `tests/p3_checks.sql`, `backend/{config,core}/*` *(committed in `885443c`)* | **IMPLEMENTED** (backend & UI; 4 historical bugs fixed) | Needs P1 auth/logout; P2 `Books.CoverImage` convention | Double `/uploads/uploads/` cover URL, float math, deadlock lock order & retry, `cart/add.php` race, `Cart.jsx` delayed remove, `cardDigits: 16`, dead `shopping/mocks.js`, reintroduced `fetch-space-assets.mjs`, 4 zero-byte `space/` files |
| **Person 4** *(no Git author yet)* | Admin Customer/Order Browser, 5 Reports | `backend/api/admin/orders/.gitkeep`, `backend/api/reports/.gitkeep`, `backend/queries/{adminOrders,reports}.php` (stubs), `frontend/src/admin/*` *(scaffolded by `PolaNasser13`)* | **NOT IMPLEMENTED** (backend); UI complete with mocks | Needs P1 `requireAdmin()`, P2/P3 tables + rich demo seed | Entire backend absent; `admin/api.js` still `useMocks = true` and imports `catalog/mocks.js` |

> **Ownership Overlap Note:** `backend/core/*` and `backend/config/database.php` were initially created by `PolaNasser13` (docs assign auth helpers to Person 1, integration to Person 3). `frontend/src/shared/Session.jsx` is inside Person 3's folder but was modified by Person 1 (`659bb72`). `database/OrderProcessingSystem_Schema.sql` was modified independently by both Person 2 (`51d9aab`) and Person 3 (`4ee138c`).

---

## 13. Person 3 Cart and Orders Deep Analysis

### 13.1 Status of the Four Previously Reported Bugs (`VERIFIED`)

| # | Historical Bug | Current Status | Code Evidence |
| :--- | :--- | :--- | :--- |
| 1 | `INSERT IGNORE` suppressing FK errors during cart creation | **FIXED** | `backend/queries/cart.php:33-48` uses plain `INSERT INTO Carts (UserID) VALUES (?)` and catches **only** SQLSTATE `'23000'` + driver code `1062`. `getCartId()` (lines 60–87) validates `$userId` with `parseCartInt`, queries `Users.Role`, throws `401`/`403` on missing/non-Client. Cart & checkout endpoints duplicate this check pre-call so HTTP `401`/`403` are returned cleanly. |
| 2 | Loose quantity parsing accepting `1.9` or `2abc` | **FIXED** | `backend/queries/cart.php:2-21` defines `parseCartInt($value, $min, $max)` accepting only `int` or `/\A[1-9][0-9]*\z/` with overflow & range guards. Used in `cart/add.php:26` and `cart/update.php:26`. Verified: **17/17 isolated assertions PASS**. |
| 3 | Whitespace-only shipping addresses accepted | **FIXED** | `backend/api/orders/checkout.php:83-87` checks `is_string($rawAddress) ? trim($rawAddress) : ''` and throws `400` if `''`. |
| 4 | Invalid `orderId` cast to `0` returning all user orders | **FIXED** | `backend/api/orders/my-orders.php:5-32` uses `array_key_exists('orderId', $_GET)` + strict `parseOrderId()`. Returns `400` on `0`, `-1`, `abc`, `1.5`, `""`, overflow. Verified: **11/11 isolated assertions PASS**. |
| 5 | Restored HTTP & SQL test files | **VERIFIED PRESENT** | `tests/http/p3_cart_orders.http` (589 lines) and `tests/p3_checks.sql` (77 lines) exist at HEAD. |

> **Important:** The previous `274/274` live test result is **historical** and cannot be assumed valid after merging Person 1 and Person 2. Live HTTP tests could not be re-run during this read-only audit (DB mutation + broken P1 login).

### 13.2 Cart Audit (`backend/queries/cart.php`, `backend/api/cart/*.php`)

- **One cart per user / concurrent creation:** Enforced by `UNIQUE (UserID)` + `1062`-only catch in `createCartIfMissing()`.
- **Ownership & role restriction:** All 4 endpoints call `requireClient()` + DB `getCartUserRole()`. Note: `GET cart/view.php` creates a `Carts` row if absent (side effect on GET; explicitly tested by `p3_cart_orders.http` B16).
- **Non-atomic add race (`INFERRED` risk, `VERIFIED` code pattern):** `cart/add.php:40-55` reads `$inCart = getCartQuantity(...)` outside a transaction, checks stock, then runs `insertCartItem` or `updateCartItemQuantity`. Two concurrent adds for the same ISBN can race into PK duplicate `1062` (`500`) or overwrite quantity (lost update).
- **JSON scalar input:** `cart/remove.php:21-23` does not check `is_array($input)` before `$input['isbn']`.
- **Totals & pricing:** Server-side from `Books.Price`, formatted with `float` + `round(..., 2)` instead of integer cents.
- **Cover URL defect (`VERIFIED`):** `cart/view.php:36` outputs `'/uploads/' . $row['CoverImage']`, giving `'/uploads/uploads/books/...'` with Person 2's stored value.

### 13.3 Checkout Audit (`backend/queries/orders.php`, `backend/api/orders/checkout.php`)

- **Card & expiry validation (`VERIFIED`):** Luhn check accepts 13–19 digits (strips spaces/hyphens), expiry regex `/^(0[1-9]|1[0-2])\/([0-9]{2})$/` checks non-past month/year (`13/13` isolated unit assertions PASS). Card data is never logged or persisted. **Mismatch:** frontend `validation.js` limits `cardDigits` to `16`.
- **Transaction & locking:** `getCartId()` runs before `beginTransaction()`. Inside the transaction: checks trimmed `ShippingAddress`, reads cart items, locks each book `SELECT ... FOR UPDATE`, checks stock (`409`), inserts `Customer_Orders`, inserts `Order_Items` with DB `Price` snapshot, runs `UPDATE Books SET StockQuantity = StockQuantity - ?` (fires both `trg_books_no_negative_stock` and `trg_books_create_replenishment`), clears cart, fetches `OrderDate`, commits. Any exception rolls back.
- **Residual risks:**
  - `lockBookRow()` runs in `ORDER BY Books.Title, Books.ISBN` order rather than `ORDER BY Books.ISBN`. Concurrent title edits could invert lock order.
  - Deadlock (`1213`) returns `500` (no retry).
  - Float math (`(float) $price * (int) $item['Quantity']`).
  - Missing `is_array($input)` guard on line 65.
  - No explicit check `if (!$book)` before `$book['StockQuantity']` (mitigated by `ON DELETE RESTRICT` FK on `Cart_Items.ISBN`).

### 13.4 Orders Audit (`backend/api/orders/my-orders.php`)

- **Isolation:** Always filters `Customer_Orders.CustomerID = ?`. Requesting another user's order returns `404 Order not found`.
- **Sorting:** `ORDER BY OrderDate DESC, OrderID DESC`; items `ORDER BY Title, ISBN`.
- **Historical prices:** Reads `Order_Items.UnitPrice` (snapshot), not `Books.Price`.
- **Residual issues:** Double `'/uploads/' . $row['CoverImage']` bug (line 58); float arithmetic; N+1 query per order; duplicates `parseCartInt` as `parseOrderId`; does not re-verify `Users.Role` against DB (low impact).

### 13.5 Frontend Shopping Pages Audit

- `Cart.jsx`: 200 ms `setTimeout` before firing `removeCartItem` can be cancelled if the user navigates away within 200 ms.
- `Checkout.jsx`: Calls `getProfile('Client')` (unused arg); clears card fields on unmount and `finally`.
- `OrderConfirmation.jsx` & `OrderDetails.jsx`: Both fetch directly via `getMyOrder(orderId)` (fixed from router-state/full-list reliance!), though neither resets `loading` on `orderId` change nor provides `onRetry`.

---

## 14. Integration Analysis

| # | Modules Involved | Files | Expected vs. Provided | Impact / Coordination |
| :--- | :--- | :--- | :--- | :--- |
| **I-1** | P1 Auth ↔ All Modules | `backend/queries/users.php`, `backend/api/{auth,profile,admin-requests}/*.php` | APIs expect clean `users.php` + `$pdo` + 16 helpers; `users.php` has parse error & helpers don't exist. | **P0 Total Auth Outage.** P1 fixes `users.php` and aligns helpers with P3/repo `core/` (`db()`, `http.php`, `auth.php`). |
| **I-2** | P1 Auth ↔ Frontend `api.js` / `Session.jsx` | `frontend/src/shared/api.js:26`, `Session.jsx:73-97`, `auth/login.php:18` | `api.js` fires `session-expired` on **any** `401`; `Session.jsx` calls `me.php` on mount and swallows errors. `login.php` uses `403`. | **P1.** Needs `hydrating` flag, ignore `401` on `me.php`/`login.php`/`request-status.php`, align error codes. Coordinate P1 + P3. |
| **I-3** | P1 Logout ↔ P3 Cart | `backend/api/auth/logout.php:12-14`, `backend/queries/cart.php:158-161` | `logout.php` calls `clearCartForUser($userId)` without `try/catch`; `getCartId()` throws if user deleted & creates cart row if absent. | **P1.** P3 should make `clearCartForUser()` safe/no-create (`DELETE Cart_Items JOIN Carts`), and P1 should wrap in `try/catch` before `logoutSession()`. |
| **I-4** | P2 Book Covers ↔ P3 Cart/Orders ↔ Schema/Docs | `bookInput.php:108`, `books.php:30`, `cart/view.php:36`, `my-orders.php:58`, `INTEGRATION.md:38`, `p3_cart_orders.http:310` | P2 stores `'uploads/books/...'` and returns `'/' . $col`. P3 prepends `'/uploads/' . $col` → `'/uploads/uploads/books/...'`. `INTEGRATION.md` says no DB column (`uploads/books/<isbn>.<ext>`). | **P1 Broken Cover Images in Cart & Orders.** All 3 teams agree on ONE canonical format (`books/...` without `uploads/` matches `Users.ProfileImage` & `Shell.jsx`, OR store `uploads/books/...` and stop prepending `/uploads/`). Update `INTEGRATION.md`, schema doc, and P3 test B17. |
| **I-5** | P1 `reapply.php` ↔ Frontend `auth/api.js` | `backend/api/auth/backend/api/auth/reapply.php`, `frontend/src/auth/api.js:9` | Frontend calls `POST /api/auth/reapply.php`; file sits 3 levels too deep. | **P0/P1 HTTP 404.** P1 moves file to `backend/api/auth/reapply.php`. |
| **I-6** | P1 Seed ↔ P1 Login ↔ Live DB | `database/seeds/01_users.sql`, live `System_Settings` | Seed doc password ≠ seed hash; live DB has 1 Admin yet `first_admin_created = '0'`. | **P1.** P1 regenerates real hash for documented dev password; reset/align DB during integration test. |
| **I-7** | P2 `api.js` / `INTEGRATION.md` ↔ Merge `861cf5f` | `frontend/INTEGRATION.md`, `frontend/src/catalog/api.js` | Merge dropped all 8 `catalog` rows from `INTEGRATION.md`. | **P2.** Restore `catalog` section & refresh statuses. |
| **I-8** | P3 Cleanup ↔ Merge `a698ad7` | `frontend/scripts/fetch-space-assets.mjs`, `shared/space/galaxy*.js` | Deleted script came back via merge conflict bias; imports missing `sharp`. | **P3.** Remove dead script & 4 zero-byte files. |
| **I-9** | P3 `checkout.php` ↔ `validation.js` | `frontend/src/shared/validation.js:12,248`, `checkout.php:10` | Frontend allows only 16 digits; backend allows 13–19. | **P2.** Coordinate card-length rule. |
| **I-10** | P4 Admin APIs ↔ P4 Frontend ↔ P2 Mocks | `frontend/src/admin/api.js`, `backend/api/{admin/orders,reports}/` | `admin/api.js` still `useMocks = true` and imports `catalog/mocks.js`; backend missing. | **P1.** Build P4 backend, flip `useMocks = false`, then remove `catalog/mocks.js`. |
| **I-11** | Vite Proxy ↔ `shared/api.js` | `frontend/vite.config.js`, `frontend/src/shared/api.js` | Works in dev via same-origin proxy; no `credentials: 'include'` and no PHP CORS headers. | **P2 (only if deployed cross-origin).** Add only if frontend/backend origins separate. |

---

## 15. Security Audit

> No exploitation or destructive testing was performed. All secrets, passwords, hashes, and session IDs are redacted.

| Severity | Finding | Location | Evidence / Trigger | Impact & Fix Direction |
| :--- | :--- | :--- | :--- | :--- |
| **High** | **Fatal Error & Local Filesystem Path Disclosure** | `backend/api/auth/backend/api/auth/reapply.php:2` | Live `POST` returns HTTP `200` HTML revealing `C:\xampp\htdocs\OrderProcessingSystem\...` because `require_once` fails before `bootstrap.php` runs `ini_set('display_errors', 0)`. | Move file to `backend/api/auth/reapply.php`; disable `display_errors` in XAMPP `php.ini` / Apache vhost. |
| **High** | **Complete Auth Subsystem Outage / Broken Session Lifecycle** | `backend/queries/users.php:267`, all P1 APIs | `me.php` returns `500`; `loginSession()` (unknown if `session_regenerate_id(true)` is called!) is missing. | Risk of session fixation if re-implemented without `session_regenerate_id(true)`. Restore clean `users.php` and secure session helpers. |
| **Medium** | **Missing Session Cookie Security Flags** | `backend/core/bootstrap.php:8` | Live `curl -i` confirmed `Set-Cookie: PHPSESSID=[REDACTED]; path=/` with no `HttpOnly`, `SameSite`, or `Secure`. | XSS cookie theft / CSRF exposure. Configure `session_set_cookie_params(['httponly'=>true,'samesite'=>'Lax','secure'=>isHttps])`. |
| **Medium** | **No CSRF Protection on State-Changing POSTs** | All `POST` endpoints under `backend/api/` | Endpoints accept cookies without CSRF token or `Origin`/`Referer` check (`SameSite` also unset). | Cross-site POSTs (e.g. cart add, checkout, approve admin) possible from third-party site. Set `SameSite=Lax` minimum; add CSRF token header if productionizing. |
| **Medium** | **Unchecked Upload Handling & Missing `is_uploaded_file`** | `backend/api/books/bookInput.php:86-109` | Calls `mime_content_type($file['tmp_name'])` and `move_uploaded_file(...)` without verifying `is_uploaded_file`, return value, or directory existence. | Partial/failed uploads fail silently or emit warnings; `UPLOAD_ERR_*` codes misreported. Add `is_uploaded_file`, `finfo`, strict error mapping, and `move_uploaded_file` result check. |
| **Medium** | **P1 `register.php` Missing Cross-Table Uniqueness Check** | `backend/api/auth/register.php:79-82` | Subsequent Admin registration only calls `findAdminRequestByUsername()`, not `usernameOrEmailTaken()`. | Existing Client username/email can queue a duplicate Pending Admin request; leaks state divergence until approval. |
| **Medium** | **Seed Password Hash Mismatch & Hardcoded Dev DB Credentials** | `database/seeds/01_users.sql:1-2`, `backend/config/database.php:7` | Hardcoded `root`/empty password in `database.php`; `01_users.sql` uses a widely known placeholder bcrypt hash (not matching documented dev password). | Keep `01_users.sql` strictly dev-only; fix hash; document never to deploy XAMPP `root` with empty password. |
| **Low** | **Weak Server-Side Validation on Book Search/Detail & Loose `(int)` Casts** | `books/search.php`, `books/detail.php`, `publishers/save.php:9`, `publisher-orders/confirm.php:8`, `bookInput.php:13` | Raw `$_GET` passed to `searchBooks`; `%`/`_` LIKE wildcards unescaped; loose `(int)` accepts `"1abc"`. | Potential heavy LIKE scans / inconsistent error handling. Validate strictly per `INTEGRATION.md`. |
| **Low** | **Direct Web Accessibility of Helper File** | `backend/api/books/bookInput.php` | Helper sits inside public `backend/api/books/` instead of `backend/core/` or `backend/queries/`. | Currently inert (defines functions only), but poor boundary. Consider relocating to `backend/queries/` or adding guard. |
| **Low** | **Unnecessary Session Creation on Public Endpoints** | `backend/core/bootstrap.php:8` | `ping.php` and unauthenticated `401` calls emit new `Set-Cookie: PHPSESSID`. | Unnecessary server session files created under unauthenticated traffic. |
| **Low** | **Minor Username Enumeration Timing/Message Check** | `backend/api/auth/register.php:32-33,80-81` | Returns generic `'Username or email is already in use.'` (good); `login.php` uses dummy bcrypt hash (good timing mitigation). | Acceptable; keep dummy hash using `PASSWORD_DEFAULT` compatible hash when fixing P1. |
| **Informational** | **Credit Card Data Handling** | `backend/api/orders/checkout.php`, `frontend/src/shopping/Checkout.jsx` | Verified card number and expiry are never stored in DB, logs, or `sessionStorage`, and UI clears state on unmount/submit. | Good practice. |

> **Verified Absent Vulnerabilities:** No SQL injection vectors found (all parameterized via PDO with `EMULATE_PREPARES = false`). No `dangerouslySetInnerHTML`, `innerHTML`, or `eval` found in frontend source. No `PasswordHash` returned by any API endpoint.

---

## 16. Code Quality and Refactoring Opportunities

| File(s) | Current Pattern | Why Problematic | Simplification | Benefit / Risk / Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| `backend/queries/users.php` | 868 lines of pasted Markdown after line 266; `PDO $pdo` param everywhere; type hints. | Fatal parse error; violates `db()` convention. | Keep only clean PHP functions calling `db()` (no `$pdo` param). | Fixes P0; must coordinate with all P1 endpoints. |
| `backend/api/cart/{view,add,update,remove}.php`, `backend/api/orders/checkout.php` | Identical 12-line `parseCartInt` + `getCartUserRole` block copied in 5 files. | Duplicated boilerplate. | Move single `requireVerifiedClient()` helper into `queries/cart.php` or `core/auth.php`. | Cleaner, less drift; coordinate if editing `core/auth.php`. |
| `backend/api/orders/my-orders.php:5-23` | `parseOrderId()` duplicates `parseCartInt($v, 1, 4294967295)`. | Code duplication. | Reuse shared strict-int helper (e.g. `parsePositiveInt` in `http.php` or `queries/cart.php`). | Consistency; low risk. |
| `backend/api/cart/view.php`, `orders/{checkout,my-orders}.php` | Float arithmetic + `round(..., 2)`. | Floating-point precision risk on edge prices. | Convert prices to integer cents (`(int) round($p * 100)` or `explode('.')`) during summation. | Exact monetary math; low risk. |
| `backend/api/orders/my-orders.php:45-80` | Calls `getClientOrderItems()` inside loop (N+1). | Extra queries as orders grow. | Single `WHERE OrderID IN (...)` query grouped in PHP. | Performance; low risk (tiny dataset). |
| `backend/queries/books.php` + `api/books/bookInput.php` | `bookInput.php` lives inside `api/books/`. | Helper exposed in API route dir; `createBook`/`updateBook` lack `try/catch`. | Move helper out of `api/` (after P2 agreement); wrap book transactions cleanly. | Better separation; low risk. |
| `frontend/src/catalog/api.js` | Dead `useMocks = false` branches & `unpackBookPayload`. | Clutters file, keeps `mocks.js` alive. | Remove mock branches after P4 stops importing `catalog/mocks.js`. | Smaller bundle & clarity; depends on P4. |
| `frontend/src/{auth,shopping}/mocks.js` | Unreferenced mock files (only `shopping/mocks.js` imports `auth/mocks.js`). | Dead code. | Delete both once confirmed unused. | Cleanup; zero runtime risk. |
| `frontend/scripts/fetch-space-assets.mjs` & `shared/space/galaxy{Fallback,Shaders,Stars,WebGL}.js` | Reintroduced dead script importing missing `sharp` + 4 zero-byte files. | Confusing dead residue. | Delete them (`P3` cleanup). | Cleaner repo; zero risk. |
| `frontend/src/auth/Profile.jsx:73,167`, `shopping/Checkout.jsx:48` | Pass unused `role` argument to `getProfile`/`updateProfile`. | Stale mock-era signatures. | Remove extra argument. | Consistency; zero risk. |
| `frontend/src/shared/Dialog.jsx` & `Drawer.jsx` | Near-identical 89-line focus-trap + exit-animation code. | Duplication (optional). | Leave as-is unless modifying; low priority. | Small readability win; avoid churn. |
| `frontend/src/shopping/Cart.jsx:52-72` | 200 ms `setTimeout` before firing delete request. | Risk of silently cancelling delete on quick navigation. | Send API immediately or keep exit animation non-blocking (fire request on click). | Prevents lost deletes; low risk. |

---

## 17. Testing and Build Results

### 17.1 Available Tests in Repository (`VERIFIED`)

- `tests/http/p3_cart_orders.http` (589 lines): VS Code REST Client suite for Person 3 — Groups A (auth/role/method), B (cart CRUD + strict int regressions), C (checkout validation + whitespace address), D (successful checkout, trigger fire, my-orders + strict `orderId`), E (out-of-stock atomic rollback), F (concurrent last-copy purchase).
- `tests/p3_checks.sql` (77 lines): Manual SQL verification assertions paired with `p3_cart_orders.http`.
- **Absent:** No PHPUnit, no Vitest/Jest/RTL, no E2E (Playwright/Cypress), no Person 1 HTTP tests on disk (`tests/http/p1_auth.http` only appears pasted inside `users.php`), no Person 2 or Person 4 tests.

### 17.2 Commands Actually Executed in This Audit (All Read-Only / Isolated)

| Command | Result | Details / What It Proves |
| :--- | :--- | :--- |
| `php -l` across all 38 files under `backend/**/*.php` (`PHP 8.2.12`) | **37 PASS / 1 FAIL** | **FAIL:** `backend/queries/users.php` line 267 — `PHP Parse error: syntax error, unexpected token "`"`. All other 37 PHP files are syntactically valid. |
| Static undefined-symbol scan (scratch script outside repo) on Person 1 APIs | **17 missing symbols** | Undefined `$pdo` in 9 files + 16 missing helper functions across `auth/`, `profile/`, `admin-requests/`. |
| Static undefined-symbol scan on P2, P3 & `ping.php` | **0 missing symbols** | All called functions resolve (excluding false-positive regex hits on `form(` in comment/string & built-in `Exception`). |
| Isolated unit test script (scratch PHP file, no DB) on P3 pure helpers | **41/41 PASS** | `parseCartInt`: **17/17 PASS**; `parseOrderId`: **11/11 PASS**; `cardNumberIsValid` + `expiryIsValid`: **13/13 PASS**. |
| Seed hash verification (scratch PHP file, no DB) | **MISMATCH** | `database/seeds/01_users.sql` bcrypt hash does **not** match documented dev password in line 1. |
| `npm run lint` (`oxlint`) in `frontend/` | **EXIT 0 — 0 warnings, 0 errors** | 80 files, 104 rules, 25 ms. |
| `npx vite build --outDir <artifact-scratch>/dist --emptyOutDir` | **EXIT 0 — built in 257 ms** | 122 modules transformed; production JS (`404.59 kB`, gzip `121.19 kB`) and CSS (`292.89 kB`, gzip `45.43 kB`). Repo `frontend/dist/` untouched. |
| Read-only `curl.exe -s -i` probes (no cookies/writes) | **Matches static findings** | `ping.php` → `200` JSON alive; `auth/me.php` → `500 Server error` (parse error); `cart/view.php` → `401`; `books/search.php` → `401`; `auth/reapply.php` → `404`; `auth/backend/api/auth/reapply.php` → `200` HTML fatal with path leak. |
| Read-only MariaDB metadata queries (`mysql -u root`) | **Connected (`10.4.32-MariaDB`)** | Confirmed 12 InnoDB tables, 11 FK rules, 6 `CHECK`s, 5 triggers, `Books.CoverImage`, `sql_mode`, row counts (Section 7.7). |

### 17.3 Tests NOT Run (and Why)

- `tests/http/p3_cart_orders.http` & `tests/p3_checks.sql` — **Cannot run:** mutates DB state + requires valid `PHPSESSID` cookies from P1 `login.php` (currently broken).
- End-to-end flows (Client, Admin approval, Trigger confirmation, Reports, Concurrency F3a/F3b) — **Cannot run:** read-only audit + P1 & P4 blocked/missing.

---

## 18. Requirements Compliance

Derived from `order_processing_system_complete_documentation.md`, `README.md`, and `frontend/INTEGRATION.md`:

| Requirement | Owner | Expected Behavior | Current Implementation | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 12 canonical tables + 11 FKs + CHECKs + 5 triggers | P1/P2/P3 | Exact schema imported cleanly | Live MariaDB matches SQL file (+ `Books.CoverImage`) | `COMPLETE` (with schema-doc drift) | Section 7.2–7.5 |
| No SQL in `backend/api/`, prepared statements only | All | All SQL in `queries/*.php` via `db()` | Compliant on SQL/prepared; P1 violates `db()` convention | `PARTIALLY COMPLETE` | Section 8 |
| JSON envelope `{success, message, data}` camelCase | All | Consistent object `data`, proper HTTP statuses | `fail()` uses `[]`; `register.php` duplicates `message`; `login.php` `403`; P2 `400` vs `404`/`409` | `PARTIALLY COMPLETE` | `http.php`, `register.php`, `login.php`, `confirm.php` |
| Client & First/Later Admin signup + approval + reapply | P1 | Transaction lock on `first_admin_created`, approval queue, rejected reapply | Logic drafted in `users.php:1-266`; broken runtime + misplaced `reapply.php` + missing taken check | `BROKEN` | Section 8.2–8.3 |
| Login with accountType, never return `PasswordHash`, logout clears cart | P1/P3 | `password_verify`, role check, session auth, delete cart items on logout | `login.php`/`logout.php` written cleanly in intent; broken by P1 errors & unguarded `clearCartForUser` | `BROKEN` | Section 10 |
| Profile edit + password + profile image (`uploads/users/`) | P1 | Multipart upload, JPEG/PNG/WebP ≤ 2 MB, relative path | Frontend complete; backend blocked by missing upload/validation helpers | `BROKEN` | `profile/update.php`, `Profile.jsx` |
| Add/Edit book (multi-author, threshold, cover) | P2 | Admin-only, full validation, cover kept if omitted | Working PHP & React; `CoverImage` column drift; minor upload hardening gaps | `PARTIALLY COMPLETE` | `api/books/*`, `queries/books.php` |
| Search books (ISBN, title, author, publisher, category) | P2 | Both roles, no duplicate rows for multi-author | `GROUP_CONCAT` subquery avoids duplicates; raw `$_GET` lacks validation | `PARTIALLY COMPLETE` | `books.php:34-66`, `search.php` |
| Publishers CRUD & Publisher Orders confirm | P2 | Admin-only, confirm increments stock once | `WHERE Status='Pending'` fires trigger once; loose `(int)` & `400` status minor issues | `COMPLETE` (minor P2/P3 polish) | `publishers/*`, `publisher-orders/*` |
| Cart CRUD + stock limits + server totals | P3 | Client-only, strict int qty, cover URL, totals | Working; double `/uploads/` bug; float math; `add.php` race | `PARTIALLY COMPLETE` | Section 13.2 |
| Checkout transaction + Luhn + non-past expiry + no card stored | P3 | Single tx, `FOR UPDATE`, stock decrement triggers, rollback | Working & card never stored; frontend 16-digit cap vs 13–19; float math; lock order | `PARTIALLY COMPLETE` | Section 13.3 |
| Customer order history & detail (isolated, `UnitPrice` snapshot) | P3 | Client sees own orders only, historical prices | Working; double `/uploads/` bug; float math | `PARTIALLY COMPLETE` | Section 13.4 |
| Admin customer/order browser | P4 | Search customers, list orders, order details | UI complete (`useMocks = true`); backend missing | `NOT IMPLEMENTED` | `admin/api.js`, `adminOrders.php` |
| 5 Admin reports (sales range, top 5 customers 3m, top 3 books/cat, book publisher order count, pending orders) | P4 | Computed by SQL on real data, empty-state safe | UI complete (`useMocks = true`); backend missing | `NOT IMPLEMENTED` | `admin/api.js`, `reports.php` |
| Money in integer cents / decimal→number | P2/P3 | Numeric JSON values, exact totals | Numerics cast properly (`int`/`float`), but totals computed in float | `PARTIALLY COMPLETE` | `books.php`, `cart/view.php`, `checkout.php`, `my-orders.php` |
| Order date format | P3 | Doc example `YYYY-MM-DD`; actual `YYYY-MM-DD HH:MM:SS` | Consistent across backend/UI/tests; UI displays `formatDate()` | `PARTIALLY COMPLETE` (doc mismatch) | `orders.php`, `format.js` |
| Demo seed data for all features & 5 reports | All | Rich seeded books, publishers, historical multi-price orders | Only broken `01_users.sql` exists; no catalog/order seeds | `NOT IMPLEMENTED` | `database/seeds/` |

---

## 19. Master Problem Register

### P0 — Critical

| ID | Issue | Category | File(s) | Owner | Dependency | Recommended Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P0-1** | `backend/queries/users.php` contains pasted Markdown from line 267–1134 → PHP Parse error (`HTTP 500` on every P1 endpoint). | Crash / Syntax | `backend/queries/users.php` | P1 | None | Rewrite clean `users.php` with only query functions calling `db()` (no Markdown, no `$pdo` param). |
| **P0-2** | 17 undefined symbols across all P1 API endpoints (`$pdo` + 16 missing validation, session, and upload helpers). | Crash / Missing Code | `backend/api/{auth,profile,admin-requests}/*.php` | P1 | Coordinate with P3 on `core/` | Implement clean shared helpers (in `backend/core/` or `users.php` helper) or switch P1 to `db()`, `jsonInput()`, `requireLogin()`, etc., with `session_regenerate_id(true)`. |
| **P0-3** | `reapply.php` saved at `backend/api/auth/backend/api/auth/reapply.php` → live `POST /api/auth/reapply.php` is `404`; hitting nested path leaks `200` HTML fatal + Windows path. | Broken Route / Security | `backend/api/auth/backend/api/auth/reapply.php` | P1 | P0-1, P0-2 | Move to `backend/api/auth/reapply.php` and delete nested `backend/` folder inside `api/auth/`. |

### P1 — High

| ID | Issue | Category | File(s) | Owner | Dependency | Recommended Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P1-1** | Person 4 backend completely missing (customer/order browser + 5 reports); `admin/api.js` still `useMocks = true`. | Missing Feature | `backend/queries/{adminOrders,reports}.php`, `backend/api/{admin/orders,reports}/`, `frontend/src/admin/api.js` | P4 | P1 auth (`requireAdmin`) | Implement all 8 P4 endpoints + 2 query files, flip `useMocks = false`. |
| **P1-2** | Double `/uploads/uploads/` `coverUrl` bug between P2 and P3 (`'uploads/books/...'` vs `'/uploads/' . $col`). | Integration Bug | `backend/api/books/bookInput.php:108`, `backend/queries/books.php:30`, `backend/api/cart/view.php:36`, `backend/api/orders/my-orders.php:58`, `frontend/INTEGRATION.md:38` | P2 + P3 | Team agreement | Standardize `CoverImage` format (recommended: store `'books/...'` like `Users.ProfileImage` and prefix `'/uploads/'` everywhere, matching `Shell.jsx` & P3 test B17) and update docs. |
| **P1-3** | `database/seeds/01_users.sql` bcrypt hash does NOT match documented dev password; hardcoded `ReviewedBy = 1`; orphan `approved_adm`; non-idempotent; live DB has `first_admin_created = '0'` despite 1 Admin. | Broken Seed / DB State | `database/seeds/01_users.sql`, live DB | P1 | P0-1, P0-2 | Generate real hash matching documented dev password; fix `approved_adm` (insert matching `Users` row or document); reset dev DB cleanly when testing. |
| **P1-4** | Missing seed files for catalog, publishers, authors, publisher orders, and historical customer orders (multi-category, multi-price `UnitPrice`). | Missing Deliverable | `database/seeds/` | P2 + P3 | P1-3 | Add `02_catalog.sql` (P2) and `03_orders.sql` (P3) covering all 5 reports & historical prices. |
| **P1-5** | `logout.php` calls `clearCartForUser()` unguarded (500 on deleted user without logging out) and `getCartId()` unnecessarily creates empty `Carts` rows on logout. | Bug / Integration | `backend/api/auth/logout.php:12-14`, `backend/queries/cart.php:158-161` | P1 + P3 | P0-1, P0-2 | P3: change `clearCartForUser` to `DELETE` via `JOIN Carts` without creating rows. P1: wrap call in `try/catch` so `logoutSession()` always executes. |
| **P1-6** | `register.php` omits `usernameOrEmailTaken()` on subsequent Admin requests; uncaught `RuntimeException`s (`403`/`404`/`409`) in `register.php`, `decide.php`, `reapply.php` become HTTP `500`. | Logic / Error Handling | `backend/api/auth/register.php:79-82`, `admin-requests/decide.php`, `reapply.php`, `queries/users.php` | P1 | P0-1 | Add taken check before `createAdminRequest()`; catch/return proper `403`/`404`/`409`; fix impossible `decideAdminRequest` self-approval check (line 198). |
| **P1-7** | `Session.jsx` lacks `hydrating` state, swallows `me.php` errors, and `shared/api.js` fires `session-expired` on **any** `401` (including unauthenticated `/auth` bootstrap). | Auth UX Bug | `frontend/src/shared/Session.jsx:73-97`, `frontend/src/shared/api.js:26` | P3 (+ P1 coord) | P0-1 | Add loading/hydrated flag, pass option to suppress `session-expired` on `me.php`/auth probes; align `login.php` status code. |

### P2 — Medium

| ID | Issue | Category | File(s) | Owner | Dependency | Recommended Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P2-1** | Session cookie lacks `HttpOnly`, `SameSite=Lax`, `Secure`; no CSRF protection on POSTs; sessions started on public `ping.php`. | Security | `backend/core/bootstrap.php:8` | P1 + P3 | None | Set `session_set_cookie_params` before `session_start()`. |
| **P2-2** | `saveCover()` skips `is_uploaded_file`, ignores `move_uploaded_file` return, misreports `UPLOAD_ERR_*`; `createBook`/`updateBook` lack `try/catch` rollback and leak orphan covers. | Robustness / Upload | `backend/api/books/bookInput.php:86-109`, `backend/queries/books.php:93-128` | P2 | None | Harden upload checks, wrap DB writes in `try/catch`, delete replaced/orphan files. |
| **P2-3** | `books/search.php` & `detail.php` accept unvalidated `$_GET`; LIKE `%`/`_` unescaped; loose `(int)` casts in `bookInput.php`, `publishers/save.php`, `publisher-orders/confirm.php`; missing `is_array($input)` guards in P2/P3 JSON readers. | Validation | `backend/api/{books,publishers,publisher-orders,cart,orders}/*.php` | P2 / P3 | None | Validate inputs per `INTEGRATION.md`, add `is_array` check to `jsonInput()` (returns `[]` for non-arrays). |
| **P2-4** | Float arithmetic instead of integer cents in Cart, Checkout, and My Orders totals. | Precision | `cart/view.php`, `orders/checkout.php`, `orders/my-orders.php` | P3 | None | Sum in integer cents and divide by `100` for JSON output. |
| **P2-5** | `cart/add.php` read-modify-write lacks transaction/row lock (concurrent add race). | Concurrency | `backend/api/cart/add.php:40-55`, `backend/queries/cart.php` | P3 | None | Wrap check + insert/update in transaction with `FOR UPDATE` (or `ON DUPLICATE KEY UPDATE`). |
| **P2-6** | `checkout.php` locks books in `Title, ISBN` order instead of `ISBN` order; no MySQL `1213` deadlock retry. | Concurrency | `backend/api/orders/checkout.php:95-103`, `queries/cart.php:96` | P3 | None | Sort lock list by `ISBN` ascending; optionally retry `1213` once. |
| **P2-7** | Card length mismatch: frontend limits to 16 digits while backend allows 13–19. | Contract Mismatch | `frontend/src/shared/validation.js:12,248` | P3 | None | Align both to `13–19` (or confirm course spec = 16). |
| **P2-8** | `Cart.jsx` 200 ms `setTimeout` before `removeCartItem` can cancel deletion on unmount. | UX / Data Bug | `frontend/src/shopping/Cart.jsx:52-72` | P3 | None | Call API immediately on click instead of delaying inside cancellable timer. |
| **P2-9** | Schema doc (`order_processing_system_complete_documentation.md`) & `INTEGRATION.md` contradict `OrderProcessingSystem_Schema.sql` (`Books.CoverImage`), and `INTEGRATION.md` lost all 8 `catalog` rows in merge `861cf5f`. | Documentation Drift | `frontend/INTEGRATION.md`, `order_processing_system_complete_documentation.md` | P2 + P3 | P1-2 | Restore `catalog` rows and document actual `CoverImage` contract. |
| **P2-10** | `profile/update.php` misses `1062` duplicate-email race catch inside transaction. | Error Handling | `backend/api/profile/update.php:40-62` | P1 | P0-1 | Catch `PDOException` `1062` → `409`. |

### P3 — Low

| ID | Issue | Category | File(s) | Owner | Dependency | Recommended Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P3-1** | `frontend/scripts/fetch-space-assets.mjs` reintroduced by merge `a698ad7` (imports missing `sharp`) + 4 zero-byte files under `shared/space/`. | Dead Code | `frontend/scripts/fetch-space-assets.mjs`, `frontend/src/shared/space/galaxy*.js` | P3 | None | Delete dead script and 4 zero-byte files. |
| **P3-2** | Unused `auth/mocks.js`, `shopping/mocks.js`; dead `useMocks` branches in `catalog/api.js`. | Dead Code | `frontend/src/{auth,shopping,catalog}/` | P1/P2/P3 | P1-1 (for `catalog/mocks.js`) | Delete unused mocks now; remove `catalog/mocks.js` once P4 flips `useMocks = false`. |
| **P3-3** | `fail()` returns `data: []` instead of `{}`; `register.php` duplicates `data.message`; `login.php` uses `403`; `create.php` uses `400` (dup ISBN); `confirm.php` collapses `404`/`409` into `400`. | API Consistency | `core/http.php`, P1/P2 endpoints | All | Coordinate | Harmonize status codes and empty object `data`. |
| **P3-4** | Duplicated 12-line client/role check across 5 P3 endpoints; duplicate `parseOrderId`; N+1 in `my-orders.php`; unused 2nd args in `Profile.jsx`/`Checkout.jsx`; `bookInput.php` inside `api/books/`. | Maintainability | P2/P3 files | P2 / P3 | None | Deduplicate helpers after P0/P1 fixes. |
| **P3-5** | `Shell.jsx` does not reset `cartCount` when `user?.role` changes; `OrderConfirmation`/`OrderDetails` lack `onRetry` & `loading` reset on `orderId` change; `Profile.jsx` doesn't revoke blob URL on save; `shared/api.js` lacks `credentials: 'include'`. | Frontend Polish | `Shell.jsx`, `OrderConfirmation.jsx`, `OrderDetails.jsx`, `Profile.jsx`, `shared/api.js` | P1 / P3 | None | Clean up during polish pass. |
| **P3-6** | `users.php` uses strict PHP type hints unlike repo style; `MariaDB sql_mode` lacks `STRICT_TRANS_TABLES`; `Authors.AuthorName` lacks `UNIQUE`. | Consistency / DB | `users.php`, XAMPP config, schema doc | P1 / P2 | None | Align style; document XAMPP `sql_mode`. |

### P4 — Optional

- Add automated PHP integration test runner (CLI script against a dedicated test DB) to avoid manual REST Client edits.
- Add `UNIQUE` / collation note for `Authors.AuthorName` and lowercase table naming awareness for Linux portability.
- Consolidate `Dialog.jsx` and `Drawer.jsx` focus-trap hook.

---

## 20. Recommended Development Roadmap

### Phase 1 — Restore Person 1 & Unblock Login (P0)
- **T1.1 (P1):** Rewrite clean `backend/queries/users.php` using `db()` (strip lines 267–1134, drop `$pdo` param, fix `decideAdminRequest()` self-check). *Accept:* `php -l` passes; zero Markdown.
- **T1.2 (P1 + P3 coord):** Add minimal shared helpers (validation, session `loginSession` with `session_regenerate_id(true)`, `logoutSession`, `saveUploadedImage`, `deleteFileQuietly`) and update P1 endpoints to use `db()` + `jsonInput()` (array-safe) + proper `403`/`404`/`409` handling + `usernameOrEmailTaken` on Admin requests + `try/catch` in `logout.php`.
- **T1.3 (P1):** Move `backend/api/auth/backend/api/auth/reapply.php` → `backend/api/auth/reapply.php` and delete stray nested directories.
- **T1.4 (P1):** Fix `database/seeds/01_users.sql` hash to match documented dev password, fix `approved_adm` consistency, document clean import order.
- **T1.5 (P1 + P3):** Configure `session_set_cookie_params` (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS) in `backend/core/bootstrap.php`.
- **Verify:** `php -l` 38/38 pass; `curl` confirms `me.php` `401` (no session), `reapply.php` not `404`, full P1 sign-up/login/approval/reapply/profile/logout cycle passes.

### Phase 2 — Fix Cross-Module Integration & Cover Contract (P1)
- **T2.1 (P2 + P3):** Agree on single `Books.CoverImage` format (recommended: `'books/<filename>'`, prefix `'/uploads/'` uniformly in `books.php`, `cart/view.php`, `my-orders.php`). Update `bookInput.php`, `books.php`, `cart/view.php`, `my-orders.php`, `INTEGRATION.md`, and `p3_cart_orders.http` B17.
- **T2.2 (P3):** Make `clearCartForUser()` delete via `JOIN Carts` without inserting empty `Carts` rows on logout.
- **T2.3 (P3 + P1):** Fix `Session.jsx` (`hydrating` state, don't swallow non-401 errors) and `shared/api.js` (suppress `session-expired` event on `me.php`/public auth probes; optionally return `401` from `login.php` once suppressed).
- **Verify:** Login, upload book cover, add to cart, checkout, view order details — cover renders on Catalog, Cart, Checkout, and Order Details; logout empties cart even without prior cart row.

### Phase 3 — Implement Person 4 Backend & Connect Admin UI (P1)
- **T3.1 (P4):** Implement `backend/queries/adminOrders.php` and `backend/api/admin/orders/{customers,customer-orders,detail}.php` (protected by `requireAdmin()`, `db()`, prepared SQL).
- **T3.2 (P4):** Implement `backend/queries/reports.php` and `backend/api/reports/{sales,top-customers,top-books,book-orders,pending-orders}.php` matching exact contracts in `frontend/src/admin/api.js`.
- **T3.3 (P4):** Flip `useMocks = false` in `frontend/src/admin/api.js` and remove `catalog/mocks.js` import; remove hardcoded default ISBN `'9780345539434'` in `BookOrdersReport.jsx` or align with seed ISBN.
- **Verify:** Manually compute all 5 reports against seeded DB and verify exact match + empty-result cases + Client `403` rejection.

### Phase 4 — Complete Seed Data & Hardening (P1/P2)
- **T4.1 (P2 + P3):** Add `database/seeds/02_catalog.sql` and `03_orders.sql` covering multiple publishers, multi-author books, all 5 categories, pending/confirmed publisher orders, multiple customers, orders spanning last 3 months and older, and historical `UnitPrice` differences.
- **T4.2 (P2):** Harden `bookInput.php` uploads (`is_uploaded_file`, `move_uploaded_file` check, orphan cleanup), add validation to `books/search.php` & `detail.php`, fix loose `(int)` casts.
- **T4.3 (P3):** Switch Cart/Checkout/Orders math to integer cents; add transaction/lock to `cart/add.php`; lock `checkout.php` rows strictly by `ISBN` + optional `1213` retry; fix `Cart.jsx` delayed remove; align `validation.js` `cardDigits` rule.

### Phase 5 — Cleanup, Simplification & Full Regression (P2/P3)
- **T5.1 (P3):** Delete `frontend/scripts/fetch-space-assets.mjs`, 4 zero-byte `shared/space/galaxy*.js` files, unused mock files, and dead `useMocks` branches in `catalog/api.js`.
- **T5.2 (All):** Deduplicate P3 client-check & `parseOrderId` helpers; harmonize `fail()` `data` and HTTP status codes; restore `catalog` rows in `INTEGRATION.md`; sync `order_processing_system_complete_documentation.md` with `CoverImage`.
- **T5.3 (All):** Run full regression: `php -l`, `npm run lint`, `vite build`, P1 auth/approval suite, P2 trigger tests (above→below, above→equal, below→below, confirm once), P3 `tests/http/p3_cart_orders.http` + `tests/p3_checks.sql` (including concurrent F3a/F3b), P4 5-report verification.

---

## 21. Important Files Reference

| File | Owner | Role |
| :--- | :--- | :--- |
| `README.md` | Shared | Ownership table, project rules, code style |
| `order_processing_system_complete_documentation.md` | Shared | Course spec, team work plan, ERD (pre-`CoverImage`) |
| `database/OrderProcessingSystem_Schema.sql` | Shared | Canonical SQL schema (12 tables, 11 FKs, 5 triggers, includes `CoverImage`) |
| `database/seeds/01_users.sql` | P1 | User/request seed (currently hash mismatch) |
| `frontend/INTEGRATION.md` | Shared | API contract & validation rules (stale — missing catalog rows) |
| `backend/config/database.php` | P3/Shared | `db()` PDO singleton |
| `backend/core/{bootstrap,http,auth}.php` | P3/Shared | Session init, JSON helpers, auth guards |
| `backend/queries/users.php` | P1 | **BROKEN** user/admin-request queries (parse error line 267) |
| `backend/queries/{books,publishers,publisherOrders}.php` | P2 | Catalog & inventory queries |
| `backend/queries/{cart,orders}.php` | P3 | Cart, locking, checkout & order history queries |
| `backend/queries/{adminOrders,reports}.php` | P4 | Empty stubs |
| `backend/api/auth/backend/api/auth/reapply.php` | P1 | **Misplaced** reapply endpoint |
| `backend/api/books/bookInput.php` | P2 | Book input validator & cover uploader |
| `backend/api/orders/{checkout,my-orders}.php` | P3 | Transactional checkout & isolated order history |
| `frontend/vite.config.js` | P3/Shared | Dev server `/api` & `/uploads` proxy |
| `frontend/src/shared/{api.js,Session.jsx,RequireRole.jsx,validation.js}` | P3/Shared | HTTP client, session context, route guard, validation |
| `frontend/src/app/{App.jsx,Shell.jsx}` | P3/Shared | Route registry, sidebar layout, cart badge, sign out |
| `frontend/src/auth/api.js` | P1 | Live auth API client |
| `frontend/src/catalog/api.js` | P2 | Live catalog API client (dead mock branches) |
| `frontend/src/shopping/api.js` | P3 | Live cart/order API client |
| `frontend/src/admin/api.js` | P4 | Mocked admin/report API client (`useMocks = true`) |
| `tests/http/p3_cart_orders.http`, `tests/p3_checks.sql` | P3 | Cart/Orders REST Client & SQL check suite |

---

## 22. Known Limitations and Unknowns

1. **Missing Person 1 helper implementations (`UNKNOWN`):** Because `requestInput`, `clean*`, `loginSession`, `logoutSession`, `currentUserId`, `currentRole`, `saveUploadedImage`, and `deleteFileQuietly` do not exist anywhere in the repo, their exact intended behavior (e.g., whether `loginSession()` calls `session_regenerate_id(true)`, what path prefix `saveUploadedImage()` returns, whether `requestInput()` handles `FormData` vs JSON) could not be verified — they may have lived in an unpushed local file on Person 1's machine.
2. **End-to-end runtime flows (`NOT TESTED`):** Login, signup, admin approval, profile image upload, book creation/cover upload, cart mutation, checkout rollback, concurrency (last-copy F3a/F3b), and logout cart clearing were **not** executed live because this is a read-only audit and Person 1 auth is broken.
3. **Live database user identities & passwords (`NOT INSPECTED`):** Intentionally excluded from queries to avoid exposing credentials or personal data.
4. **Apache / PHP `php.ini` configuration (`UNKNOWN`):** Only observed `display_errors` is enabled globally in Apache/XAMPP (proven by the misplaced `reapply.php` fatal HTML output). Other `php.ini` limits (`upload_max_filesize`, `post_max_size`, `session.cookie_*`) were not inspected.
5. **Production deployment topology (`UNKNOWN`):** Vite proxy assumes dev server on port `5173` forwarding to Apache on `localhost`. Production hosting/build serving strategy (e.g. SPA fallback rewrite rules) is not configured in the repository.
6. **Person 4 progress outside Git (`UNKNOWN`):** No branches or commits exist from Person 4 in this repository.
7. **Untested `tests/http/p3_cart_orders.http` against merged HEAD:** Last `274/274` result is purely historical and unverified at commit `7176853`.

---

## 23. Instructions for the Next AI

> **Read these instructions carefully before making any change.**

### Mandatory Operating Directives

- **"Before changing any file, inspect its current contents, inspect its Git history and working-tree status, identify its owner, and understand all callers and dependencies. Never assume the repository still matches a previous report."**
- **"Do not perform broad refactoring before understanding and fixing critical integration and correctness issues. Make small, controlled changes and run relevant regression tests after each logical change."**

### Quick-Start Orientation

1. **What the app is:** **AlexBook** (`OrderProcessingSystem`), a React 19 + Vite 8 + Bootstrap 5 frontend talking via Vite proxy (`/api`, `/uploads`) to a plain PHP 8.2 + PDO backend backed by MariaDB 10.4 (`12` InnoDB tables, `5` triggers). No Composer, no PHP classes/framework, no TypeScript.
2. **Ownership & boundaries (from `README.md`):**
   - **P1:** `backend/api/{auth,profile,admin-requests}`, `backend/queries/users.php`, `database/seeds/01_users.sql`, `frontend/src/auth`
   - **P2:** `backend/api/{books,publishers,publisher-orders}`, `backend/queries/{books,publishers,publisherOrders}.php`, `frontend/src/catalog`
   - **P3:** `backend/api/{cart,orders}`, `backend/queries/{cart,orders}.php`, `frontend/src/{shopping,app,shared}`, `tests/{http/p3_cart_orders.http,p3_checks.sql}`
   - **P4:** `backend/api/{admin/orders,reports}`, `backend/queries/{adminOrders,reports}.php`, `frontend/src/admin`
   - **Never edit another person's files without explicit user instruction/coordination.**
3. **Contracts you must keep consistent:**
   - Response envelope: `{success, message, data}` with `camelCase` keys (`backend/core/http.php`).
   - All SQL in `backend/queries/*.php` using `db()` and PDO prepared statements.
   - `Books.CoverImage` ↔ `coverUrl` contract across P2, P3, and Frontend (currently mismatched — fix once across all consumers!).
   - `Users.ProfileImage` ↔ `/uploads/${user.profileImage}` in `Shell.jsx` & `Profile.jsx`.
   - `logout.php` calls `clearCartForUser($userId)` from `backend/queries/cart.php`.
   - `Books` stock updates must always run `UPDATE Books SET StockQuantity = ...` so the 3 inventory triggers fire.
   - Never store credit card details or expose `PasswordHash`.
4. **Fix in this exact order:**
   1. Fix P1 (`users.php` Markdown corruption, 17 missing symbols, misplaced `reapply.php`, `01_users.sql` hash mismatch, `logout.php` guard, `register.php` taken check, `decideAdminRequest` self-check).
   2. Fix cross-module integration (`CoverImage`/`coverUrl` double `/uploads/` bug, `clearCartForUser` no-create delete, `Session.jsx` hydration + `api.js` `401` handling, `bootstrap.php` session cookie flags).
   3. Implement P4 backend (`adminOrders.php`, `reports.php`, 8 API endpoints) and switch `frontend/src/admin/api.js` to `useMocks = false`.
   4. Add catalog & historical order seed files and harden uploads/validation/money math/concurrency.
   5. Clean up dead scripts/mocks/zero-byte files and update stale docs (`INTEGRATION.md`, schema doc).
5. **Do NOT trust these outdated assumptions:**
   - Do **not** assume `INTEGRATION.md` is accurate (it lost all 8 `catalog` rows and disagrees with the schema on `CoverImage`).
   - Do **not** assume `01_users.sql`'s commented password works against its hash (it does NOT).
   - Do **not** assume the live local DB matches `01_users.sql` (it holds P3's 3-user/6-book test fixture with `first_admin_created = '0'`).
   - Do **not** assume the previous `274/274` P3 test pass still holds post-merge.
   - Do **not** assume `frontend/scripts/fetch-space-assets.mjs` was permanently deleted (merge `a698ad7` brought it back).
6. **Tests to run after changes:**
   - `C:\xampp\php\php.exe -l` on every touched/all PHP files under `backend/`.
   - `npm run lint` and `npm run build` in `frontend/`.
   - Full P1 auth/approval/reapply/profile/logout cycle against clean DB.
   - Full P2 trigger matrix (above→below, above→equal, below→below, confirm once) + cover upload.
   - Full P3 `tests/http/p3_cart_orders.http` + `tests/p3_checks.sql` (Groups A–F, including concurrent F3a/F3b).
   - Full P4 admin browser + 5 reports checked against manually calculated SQL totals and empty-result cases.
