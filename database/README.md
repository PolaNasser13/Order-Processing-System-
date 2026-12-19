# Database Setup and Seeds

All seeded accounts and seeded admin registration requests in `database/seeds/01_users.sql` share the dev-only password:

`Password@123`

## Seeded Accounts

- `admin_one` (UserID 1, Admin)
- `admin_two` (UserID 2, Admin, linked to the Approved request row reviewed by UserID 1)
- `client_01` through `client_08` (UserID 3 through 10, Client)
- `pending_adm` (Pending request in `Admin_Registration_Requests`)
- `rejected_adm` (Rejected request in `Admin_Registration_Requests`, reviewed by UserID 1)

## Reset Scripts

- `database\reset_empty.bat`: drops and recreates the `OrderProcessingSystem` database and loads `database\OrderProcessingSystem_Schema.sql` only (`first_admin_created` starts at `'0'`).
- `database\reset_demo.bat`: drops and recreates the `OrderProcessingSystem` database, loads the schema, then loads every `.sql` file in `database\seeds\` in sorted order (`01_users.sql`, `02_catalog.sql`, `03_orders.sql`).
