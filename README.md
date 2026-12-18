# OrderProcessingSystem

Online bookstore for a database course.

## Stack

- Frontend: React + Vite (JavaScript) + Bootstrap
- Backend: PHP 8 + PDO (plain functions only, no Composer, no framework, no classes)
- Database: MySQL (XAMPP)

## Setup

1. Clone into `C:\xampp\htdocs\OrderProcessingSystem`
2. Start Apache and MySQL in XAMPP
3. Import `database/OrderProcessingSystem_Schema.sql` in phpMyAdmin
4. Run `cd frontend`, `npm install`, `npm run dev`
5. Open http://localhost:5173

## Ownership

| Person | Backend API | Queries | Frontend |
| --- | --- | --- | --- |
| Person 1 | `backend/api/auth`, `backend/api/profile`, `backend/api/admin-requests` | `backend/queries/users.php` | `frontend/src/auth` |
| Person 2 | `backend/api/books`, `backend/api/publishers`, `backend/api/publisher-orders` | `backend/queries/books.php`, `backend/queries/publishers.php`, `backend/queries/publisherOrders.php` | `frontend/src/catalog` |
| Person 3 | `backend/api/cart`, `backend/api/orders` | `backend/queries/cart.php`, `backend/queries/orders.php` | `frontend/src/shopping`, `frontend/src/app`, `frontend/src/shared` |
| Person 4 | `backend/api/admin`, `backend/api/reports` | `backend/queries/adminOrders.php`, `backend/queries/reports.php` | `frontend/src/admin` |

## PROJECT RULES (apply to every future task too)

1. No SQL inside backend/api/. All SQL lives in backend/queries/*.php as plain functions that call db().
2. Always PDO prepared statements.
3. Every JSON response is {success, message, data}, with camelCase keys.
4. Never edit files owned by another person.

## CODE STYLE (apply to every future task too)

The code must look like a human student wrote it by hand: short, plain, easy to explain line by line in an oral exam.
- No docblocks, no @param/@return, no banner or separator comments, no TODO, no emojis.
- Comment only when the reason is not obvious: one short lowercase line.
- No unused code, no extra abstraction layers, no "helper" for something used once, no defensive checks that nothing needs.
- Name things by what they are (getCart, addItem, checkout), never generic names like processData or handleItems.
- PHP: plain functions, camelCase, 4 spaces, single quotes, no type hints unless needed, no classes.
- React: function components, one component per file, PascalCase file names for components, hooks only useState/useEffect/useContext unless truly needed, plain .css file next to its component, no TypeScript, no PropTypes, no console.log left behind.
