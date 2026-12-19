<?php

function findUserByUsername(PDO $pdo, string $username): ?array
{
    $stmt = $pdo->prepare(
        'SELECT UserID, Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage, CreatedAt
         FROM Users WHERE Username = ? LIMIT 1'
    );
    $stmt->execute([$username]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function findUserById(PDO $pdo, int $userId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT UserID, Username, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage, CreatedAt
         FROM Users WHERE UserID = ? LIMIT 1'
    );
    $stmt->execute([$userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function usernameOrEmailTaken(PDO $pdo, string $username, string $email, ?int $excludeUserId = null): array
{
    $sql = 'SELECT UserID FROM Users WHERE (Username = ? OR Email = ?)';
    $params = [$username, $email];
    if ($excludeUserId !== null) {
        $sql .= ' AND UserID <> ?';
        $params[] = $excludeUserId;
    }
    $stmt = $pdo->prepare($sql . ' LIMIT 1');
    $stmt->execute($params);
    if ($stmt->fetchColumn() !== false) {
        return ['taken' => true, 'source' => 'users'];
    }

    $req = $pdo->prepare(
        "SELECT RequestID FROM Admin_Registration_Requests
         WHERE Status = 'Pending' AND (Username = ? OR Email = ?) LIMIT 1"
    );
    $req->execute([$username, $email]);
    if ($req->fetchColumn() !== false) {
        return ['taken' => true, 'source' => 'pending_request'];
    }

    return ['taken' => false, 'source' => null];
}

function createClient(PDO $pdo, array $data): int
{
    $stmt = $pdo->prepare(
        "INSERT INTO Users
            (Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Client', NULL)"
    );
    $stmt->execute([
        $data['username'],
        $data['passwordHash'],
        $data['firstName'],
        $data['lastName'],
        $data['email'],
        $data['phone'],
        $data['shippingAddress'],
    ]);
    return (int) $pdo->lastInsertId();
}

function createFirstAdminIfOpen(PDO $pdo, array $data): ?int
{
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare(
            "SELECT SettingValue FROM System_Settings
             WHERE SettingKey = 'first_admin_created' FOR UPDATE"
        );
        $stmt->execute();
        $val = $stmt->fetchColumn();
        if ($val === false || (string) $val !== '0') {
            $pdo->rollBack();
            return null;
        }

        $taken = usernameOrEmailTaken($pdo, $data['username'], $data['email']);
        if ($taken['taken']) {
            $pdo->rollBack();
            throw new RuntimeException('Username or email is already in use.', 409);
        }

        $ins = $pdo->prepare(
            "INSERT INTO Users
                (Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
             VALUES (?, ?, ?, ?, ?, ?, NULL, 'Admin', NULL)"
        );
        $ins->execute([
            $data['username'],
            $data['passwordHash'],
            $data['firstName'],
            $data['lastName'],
            $data['email'],
            $data['phone'],
        ]);
        $userId = (int) $pdo->lastInsertId();

        $upd = $pdo->prepare(
            "UPDATE System_Settings SET SettingValue = '1'
             WHERE SettingKey = 'first_admin_created'"
        );
        $upd->execute();

        $pdo->commit();
        return $userId;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

function createAdminRequest(PDO $pdo, array $data): int
{
    $stmt = $pdo->prepare(
        "INSERT INTO Admin_Registration_Requests
            (Username, PasswordHash, FirstName, LastName, Email, Phone, Status)
         VALUES (?, ?, ?, ?, ?, ?, 'Pending')"
    );
    $stmt->execute([
        $data['username'],
        $data['passwordHash'],
        $data['firstName'],
        $data['lastName'],
        $data['email'],
        $data['phone'],
    ]);
    return (int) $pdo->lastInsertId();
}

function findAdminRequestByUsername(PDO $pdo, string $username): ?array
{
    $stmt = $pdo->prepare(
        'SELECT RequestID, Username, PasswordHash, FirstName, LastName, Email, Phone,
                Status, ReviewedBy, ReviewedAt, DecisionNote, CreatedAt
         FROM Admin_Registration_Requests WHERE Username = ? LIMIT 1'
    );
    $stmt->execute([$username]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

function listPendingAdminRequests(PDO $pdo): array
{
    $stmt = $pdo->query(
        "SELECT RequestID AS requestId, Username AS username, FirstName AS firstName,
                LastName AS lastName, Email AS email, Phone AS phone, Status AS status,
                DecisionNote AS decisionNote, CreatedAt AS createdAt
         FROM Admin_Registration_Requests
         WHERE Status = 'Pending'
         ORDER BY CreatedAt ASC, RequestID ASC"
    );
    return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
}

function decideAdminRequest(PDO $pdo, int $requestId, int $reviewerId, string $decision, ?string $note): array
{
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare(
            'SELECT RequestID, Username, PasswordHash, FirstName, LastName, Email, Phone, Status
             FROM Admin_Registration_Requests WHERE RequestID = ? FOR UPDATE'
        );
        $stmt->execute([$requestId]);
        $req = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$req) {
            throw new RuntimeException('Request not found.', 404);
        }
        if ($req['Status'] !== 'Pending') {
            throw new RuntimeException('Request has already been decided.', 409);
        }

        $createdUserId = null;
        if ($decision === 'Approved') {
            $ins = $pdo->prepare(
                "INSERT INTO Users
                    (Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
                 VALUES (?, ?, ?, ?, ?, ?, NULL, 'Admin', NULL)"
            );
            $ins->execute([
                $req['Username'],
                $req['PasswordHash'],
                $req['FirstName'],
                $req['LastName'],
                $req['Email'],
                $req['Phone'],
            ]);
            $createdUserId = (int) $pdo->lastInsertId();
            if ($createdUserId === $reviewerId) {
                throw new RuntimeException('An Admin cannot approve their own request.', 403);
            }
        }

        $upd = $pdo->prepare(
            'UPDATE Admin_Registration_Requests
             SET Status = ?, ReviewedBy = ?, ReviewedAt = NOW(), DecisionNote = ?
             WHERE RequestID = ?'
        );
        $upd->execute([$decision, $reviewerId, $note !== '' ? $note : null, $requestId]);

        $pdo->commit();
        return [
            'requestId' => (int) $req['RequestID'],
            'status' => $decision,
            'decisionNote' => $note ?? '',
            'createdUserId' => $createdUserId,
        ];
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

function reapplyAdminRequest(PDO $pdo, int $requestId): void
{
    $stmt = $pdo->prepare(
        "UPDATE Admin_Registration_Requests
         SET Status = 'Pending', ReviewedBy = NULL, ReviewedAt = NULL, DecisionNote = NULL
         WHERE RequestID = ? AND Status = 'Rejected'"
    );
    $stmt->execute([$requestId]);
    if ($stmt->rowCount() === 0) {
        throw new RuntimeException('Only rejected requests can be reapplied.', 409);
    }
}

function updateUserProfile(PDO $pdo, int $userId, array $fields, ?string $newPasswordHash): void
{
    $sql = 'UPDATE Users
            SET FirstName = ?, LastName = ?, Email = ?, Phone = ?, ShippingAddress = ?';
    $params = [
        $fields['firstName'],
        $fields['lastName'],
        $fields['email'],
        $fields['phone'],
        $fields['shippingAddress'],
    ];

    if ($newPasswordHash !== null) {
        $sql .= ', PasswordHash = ?';
        $params[] = $newPasswordHash;
    }

    $sql .= ' WHERE UserID = ?';
    $params[] = $userId;

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
}

function setProfileImage(PDO $pdo, int $userId, ?string $relativePath): void
{
    $stmt = $pdo->prepare('UPDATE Users SET ProfileImage = ? WHERE UserID = ?');
    $stmt->execute([$relativePath, $userId]);
}
```[cite: 12, 17, 26]

---

### 2. Auth Endpoints (`backend/api/auth/*.php`)

#### `backend/api/auth/register.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$accountType = cleanEnum($in['accountType'] ?? '', ['Client', 'Admin'], 'Account type');
$username = cleanUsername($in['username'] ?? '', 'signup');
$password = cleanPassword($in['password'] ?? '', 'signup');
$firstName = cleanName($in['firstName'] ?? '', 'First name');
$lastName = cleanName($in['lastName'] ?? '', 'Last name');
$email = cleanEmail($in['email'] ?? '');
$phone = cleanPhone($in['phone'] ?? '');
$shippingAddress = $accountType === 'Client'
    ? cleanAddress($in['shippingAddress'] ?? '', 'Shipping address')
    : null;

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$payload = [
    'username' => $username,
    'passwordHash' => $passwordHash,
    'firstName' => $firstName,
    'lastName' => $lastName,
    'email' => $email,
    'phone' => $phone,
    'shippingAddress' => $shippingAddress,
];

if ($accountType === 'Client') {
    $taken = usernameOrEmailTaken($pdo, $username, $email);
    if ($taken['taken']) {
        fail('Username or email is already in use.', 409);
    }

    try {
        $userId = createClient($pdo, $payload);
    } catch (PDOException $e) {
        if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
            fail('Username or email is already in use.', 409);
        }
        throw $e;
    }

    loginSession($userId, 'Client');
    ok([
        'user' => [
            'userId' => $userId,
            'role' => 'Client',
            'firstName' => $firstName,
            'lastName' => $lastName,
            'email' => $email,
            'phone' => $phone,
            'shippingAddress' => $shippingAddress,
            'profileImage' => '',
        ],
        'message' => 'Client account created.',
    ], 'Client account created.');
}

// Admin flow: first Admin direct if open, otherwise Pending request
$firstAdminId = createFirstAdminIfOpen($pdo, $payload);
if ($firstAdminId !== null) {
    loginSession($firstAdminId, 'Admin');
    ok([
        'user' => [
            'userId' => $firstAdminId,
            'role' => 'Admin',
            'firstName' => $firstName,
            'lastName' => $lastName,
            'email' => $email,
            'phone' => $phone,
            'shippingAddress' => null,
            'profileImage' => '',
        ],
        'message' => 'First Admin account created.',
    ], 'First Admin account created.');
}

$existingReq = findAdminRequestByUsername($pdo, $username);
if ($existingReq) {
    fail('An Admin registration request already exists for this username or email.', 409);
}

try {
    createAdminRequest($pdo, $payload);
} catch (PDOException $e) {
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        fail('An Admin registration request already exists for this username or email.', 409);
    }
    throw $e;
}

ok([
    'status' => 'Pending',
    'decisionNote' => '',
    'message' => 'Registration request submitted. An existing Admin must approve your account before sign in.',
], 'Registration request submitted.');
```[cite: 12, 16, 17, 25]

#### `backend/api/auth/login.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$accountType = cleanEnum($in['accountType'] ?? '', ['Client', 'Admin'], 'Account type');
$username = cleanUsername($in['username'] ?? '', 'signin');
$password = cleanPassword($in['password'] ?? '', 'signin');

$user = findUserByUsername($pdo, $username);
$dummyHash = '$2y$10$usesomesillystringfore7hLuam/.QzIts.pGVU6.rgWYWRMurphy';
$hashToVerify = $user['PasswordHash'] ?? $dummyHash;
$validPassword = password_verify($password, $hashToVerify);

if (!$user || !$validPassword || $user['Role'] !== $accountType) {
    fail('Invalid username, password or account type', 403);
}

$userId = (int) $user['UserID'];
loginSession($userId, $user['Role']);

ok([
    'userId' => $userId,
    'role' => $user['Role'],
    'firstName' => $user['FirstName'],
    'lastName' => $user['LastName'],
    'profileImage' => $user['ProfileImage'] ?? '',
], 'Signed in.');
```[cite: 12, 16, 17]

#### `backend/api/auth/logout.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
if (file_exists(__DIR__ . '/../../queries/cart.php')) {
    require_once __DIR__ . '/../../queries/cart.php';
}

requireMethod('POST');

$userId = currentUserId();
$role = currentRole();

if ($userId !== null && $role === 'Client' && function_exists('clearCartForUser')) {
    clearCartForUser($userId);
}

logoutSession();
ok([], 'Signed out.');
```[cite: 12, 13, 16, 17]

#### `backend/api/auth/me.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('GET');
$userId = requireLogin();

$user = findUserById($pdo, $userId);
if (!$user) {
    logoutSession();
    fail('Session expired', 401);
}

ok([
    'userId' => (int) $user['UserID'],
    'role' => $user['Role'],
    'firstName' => $user['FirstName'],
    'lastName' => $user['LastName'],
    'profileImage' => $user['ProfileImage'] ?? '',
]);
```[cite: 12, 13, 16, 17]

#### `backend/api/auth/request-status.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$username = cleanUsername($in['username'] ?? '', 'signin');
$password = cleanPassword($in['password'] ?? '', 'signin');

$req = findAdminRequestByUsername($pdo, $username);
$dummyHash = '$2y$10$usesomesillystringfore7hLuam/.QzIts.pGVU6.rgWYWRMurphy';
if (!$req || !password_verify($password, $req['PasswordHash'] ?? $dummyHash)) {
    fail('Invalid username, password or account type', 403);
}

ok([
    'status' => $req['Status'],
    'decisionNote' => $req['DecisionNote'] ?? '',
]);
```[cite: 12, 16, 17]

#### `backend/api/auth/reapply.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$in = requestInput();

$username = cleanUsername($in['username'] ?? '', 'signin');
$password = cleanPassword($in['password'] ?? '', 'signin');

$req = findAdminRequestByUsername($pdo, $username);
$dummyHash = '$2y$10$usesomesillystringfore7hLuam/.QzIts.pGVU6.rgWYWRMurphy';
if (!$req || !password_verify($password, $req['PasswordHash'] ?? $dummyHash)) {
    fail('Invalid username, password or account type', 403);
}

if ($req['Status'] !== 'Rejected') {
    fail('Only rejected requests can be reapplied.', 409);
}

$taken = usernameOrEmailTaken($pdo, $req['Username'], $req['Email']);
if ($taken['taken']) {
    fail('Username or email is no longer available.', 409);
}

reapplyAdminRequest($pdo, (int) $req['RequestID']);
ok(['status' => 'Pending'], 'Request resubmitted.');
```[cite: 12, 16, 17]

---

### 3. Profile Endpoints (`backend/api/profile/*.php`)

#### `backend/api/profile/view.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('GET');
$userId = requireLogin();

$user = findUserById($pdo, $userId);
if (!$user) {
    logoutSession();
    fail('Session expired', 401);
}

ok([
    'userId' => (int) $user['UserID'],
    'username' => $user['Username'],
    'role' => $user['Role'],
    'firstName' => $user['FirstName'],
    'lastName' => $user['LastName'],
    'email' => $user['Email'],
    'phone' => $user['Phone'],
    'shippingAddress' => $user['ShippingAddress'],
    'profileImage' => $user['ProfileImage'] ?? '',
]);
```[cite: 12, 17]

#### `backend/api/profile/update.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$userId = requireLogin();
$in = requestInput();

$current = findUserById($pdo, $userId);
if (!$current) {
    logoutSession();
    fail('Session expired', 401);
}

$firstName = cleanName($in['firstName'] ?? '', 'First name');
$lastName = cleanName($in['lastName'] ?? '', 'Last name');
$email = cleanEmail($in['email'] ?? '');
$phone = cleanPhone($in['phone'] ?? '');
$shippingAddress = $current['Role'] === 'Client'
    ? cleanAddress($in['shippingAddress'] ?? '', 'Shipping address')
    : null;

$passwordRaw = (string) ($in['password'] ?? '');
$newPasswordHash = $passwordRaw !== ''
    ? password_hash(cleanPassword($passwordRaw, 'signup'), PASSWORD_DEFAULT)
    : null;

$taken = usernameOrEmailTaken($pdo, $current['Username'], $email, $userId);
if ($taken['taken']) {
    fail('Email is already in use.', 409);
}

$newImageRel = null;
if (!empty($_FILES['profileImage']) && ($_FILES['profileImage']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $newImageRel = saveUploadedImage($_FILES['profileImage'], 'users', 'u' . $userId);
}

$oldImageRel = $current['ProfileImage'] ?? null;

$pdo->beginTransaction();
try {
    updateUserProfile($pdo, $userId, [
        'firstName' => $firstName,
        'lastName' => $lastName,
        'email' => $email,
        'phone' => $phone,
        'shippingAddress' => $shippingAddress,
    ], $newPasswordHash);

    if ($newImageRel !== null) {
        setProfileImage($pdo, $userId, $newImageRel);
    }
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($newImageRel !== null && function_exists('deleteFileQuietly')) {
        deleteFileQuietly($newImageRel);
    }
    throw $e;
}

if ($newImageRel !== null && $oldImageRel && $oldImageRel !== $newImageRel && function_exists('deleteFileQuietly')) {
    deleteFileQuietly($oldImageRel);
}

$updated = findUserById($pdo, $userId);
ok([
    'userId' => (int) $updated['UserID'],
    'username' => $updated['Username'],
    'role' => $updated['Role'],
    'firstName' => $updated['FirstName'],
    'lastName' => $updated['LastName'],
    'email' => $updated['Email'],
    'phone' => $updated['Phone'],
    'shippingAddress' => $updated['ShippingAddress'],
    'profileImage' => $updated['ProfileImage'] ?? '',
], 'Profile updated.');
```[cite: 12, 13, 16, 17]

---

### 4. Admin Request Endpoints (`backend/api/admin-requests/*.php`)

#### `backend/api/admin-requests/list.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('GET');
requireAdmin();

ok(listPendingAdminRequests($pdo));
```[cite: 12, 17]

#### `backend/api/admin-requests/decide.php`
```php
<?php
require_once __DIR__ . '/../../core/bootstrap.php';
require_once __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$adminId = requireAdmin();
$in = requestInput();

$requestId = cleanInt($in['requestId'] ?? 0, 'Request ID', 1);
$decision = cleanEnum($in['decision'] ?? '', ['Approved', 'Rejected'], 'Decision');
$noteRaw = trim((string) ($in['decisionNote'] ?? ''));
$note = $noteRaw !== '' ? cleanText($noteRaw, 'Decision note', false, 200) : '';

try {
    $result = decideAdminRequest($pdo, $requestId, $adminId, $decision, $note);
} catch (PDOException $e) {
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        fail('An Admin user with that username or email already exists.', 409);
    }
    throw $e;
}

ok($result, "Request {$decision}.");
```[cite: 12, 17, 23, 25]

---

### 5. Seed & HTTP Tests

#### `database/seeds/01_users.sql`
```sql
-- Dev-only password for all seeded users/requests: Password@123
SET @dev_hash := '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

INSERT INTO Users
    (Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
VALUES
    ('admin_one', @dev_hash, 'Nadia', 'Mansour', 'admin1@alexbook.local', '01000000001', NULL, 'Admin', NULL),
    ('admin_two', @dev_hash, 'Karim', 'Hassan', 'admin2@alexbook.local', '01000000002', NULL, 'Admin', NULL),
    ('client_01', @dev_hash, 'Omar', 'Ali', 'client1@alexbook.local', '01100000001', '12 Stanley St, Alexandria', 'Client', NULL),
    ('client_02', @dev_hash, 'Salma', 'Mahmoud', 'client2@alexbook.local', '01100000002', '45 Gleem Bay, Alexandria', 'Client', NULL),
    ('client_03', @dev_hash, 'Youssef', 'Tarek', 'client3@alexbook.local', '01100000003', '8 Smouha Ave, Alexandria', 'Client', NULL),
    ('client_04', @dev_hash, 'Mona', 'Adel', 'client4@alexbook.local', '01100000004', '21 Louran Rd, Alexandria', 'Client', NULL),
    ('client_05', @dev_hash, 'Hossam', 'Nabil', 'client5@alexbook.local', '01100000005', '33 Sporting St, Alexandria', 'Client', NULL),
    ('client_06', @dev_hash, 'Dina', 'Sherif', 'client6@alexbook.local', '01100000006', '9 Saba Pasha, Alexandria', 'Client', NULL),
    ('client_07', @dev_hash, 'Tamer', 'Ibrahim', 'client7@alexbook.local', '01100000007', '17 Miami St, Alexandria', 'Client', NULL),
    ('client_08', @dev_hash, 'Rania', 'Samir', 'client8@alexbook.local', '01100000008', '54 Sidi Gaber, Alexandria', 'Client', NULL);

UPDATE System_Settings
SET SettingValue = '1'
WHERE SettingKey = 'first_admin_created';

INSERT INTO Admin_Registration_Requests
    (Username, PasswordHash, FirstName, LastName, Email, Phone, Status, ReviewedBy, ReviewedAt, DecisionNote)
VALUES
    ('pending_adm', @dev_hash, 'Basem', 'Fouad', 'pending.adm@alexbook.local', '01200000001', 'Pending', NULL, NULL, NULL),
    ('rejected_adm', @dev_hash, 'Heba', 'Kamal', 'rejected.adm@alexbook.local', '01200000002', 'Rejected', 1, NOW(), 'Missing verification note.'),
    ('approved_adm', @dev_hash, 'Ziad', 'Ramy', 'approved.adm@alexbook.local', '01200000003', 'Approved', 1, NOW(), 'Approved during seed.');
```[cite: 17]

#### `tests/http/p1_auth.http`
```http
@baseUrl = http://localhost/OrderProcessingSystem/backend

### 1. Client sign-up
POST {{baseUrl}}/api/auth/register.php
Content-Type: application/json

{
  "accountType": "Client",
  "username": "new_client",
  "password": "Password@123",
  "firstName": "Ali",
  "lastName": "Hassan",
  "email": "new.client@alexbook.local",
  "phone": "01111222333",
  "shippingAddress": "10 Fouad St, Alexandria"
}

### 2. Sign in (Client)
POST {{baseUrl}}/api/auth/login.php
Content-Type: application/json

{
  "accountType": "Client",
  "username": "client_01",
  "password": "Password@123"
}

### 3. Wrong account type (403)
POST {{baseUrl}}/api/auth/login.php
Content-Type: application/json

{
  "accountType": "Admin",
  "username": "client_01",
  "password": "Password@123"
}

### 4. Current session user
GET {{baseUrl}}/api/auth/me.php

### 5. Profile view & update
GET {{baseUrl}}/api/profile/view.php

### 6. Admin requests list (Admin only)
GET {{baseUrl}}/api/admin-requests/list.php

### 7. Reapply rejected request
POST {{baseUrl}}/api/auth/reapply.php
Content-Type: application/json

{
  "username": "rejected_adm",
  "password": "Password@123"
}

### 8. Logout
POST {{baseUrl}}/api/auth/logout.php
```[cite: 17]

---

### 6. Complete Frontend Files

#### `frontend/src/auth/api.js`
```javascript
import { api } from '../shared/api'

const ENDPOINTS = {
  me: '/api/auth/me.php',
  signIn: '/api/auth/login.php',
  signUp: '/api/auth/register.php',
  logout: '/api/auth/logout.php',
  requestStatus: '/api/auth/request-status.php',
  reapplyAdminRequest: '/api/auth/reapply.php',
  profileView: '/api/profile/view.php',
  profileUpdate: '/api/profile/update.php',
  requestsList: '/api/admin-requests/list.php',
  requestsDecide: '/api/admin-requests/decide.php',
}

export async function getCurrentUser() {
  return api(ENDPOINTS.me)
}

export async function signInUser({ accountType, username, password }) {
  return api(ENDPOINTS.signIn, { accountType, username, password })
}

export async function logoutUser() {
  return api(ENDPOINTS.logout, {})
}

export async function signUpUser(payload) {
  return api(ENDPOINTS.signUp, payload)
}

export async function getProfile() {
  return api(ENDPOINTS.profileView)
}

export async function updateProfile(payload) {
  return api(ENDPOINTS.profileUpdate, payload)
}

export async function listAdminRequests() {
  return api(ENDPOINTS.requestsList)
}

export async function requestStatus({ username, password }) {
  return api(ENDPOINTS.requestStatus, { username, password })
}

export async function reapplyAdminRequest({ username, password }) {
  return api(ENDPOINTS.reapplyAdminRequest, { username, password })
}

export async function decideAdminRequest({ requestId, decision, decisionNote = '' }) {
  return api(ENDPOINTS.requestsDecide, { requestId, decision, decisionNote })
}
```[cite: 17, 24]

#### `frontend/src/shared/Session.jsx`
```jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../auth/api'

const STORAGE_KEY = 'alexbook_user'
const SessionContext = createContext(null)

function readStoredUser() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.userId || !parsed.role) return null
    return {
      userId: parsed.userId,
      role: parsed.role,
      firstName: parsed.firstName || '',
      lastName: parsed.lastName || '',
      profileImage: parsed.profileImage || '',
    }
  } catch {
    return null
  }
}

function writeStoredUser(user) {
  if (!user) {
    window.sessionStorage.removeItem(STORAGE_KEY)
    return
  }
  const minimal = {
    userId: user.userId,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    profileImage: user.profileImage || '',
  }
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(minimal))
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const navigate = useNavigate()

  const signIn = (nextUser) => {
    const normalized = {
      userId: nextUser.userId,
      role: nextUser.role,
      firstName: nextUser.firstName,
      lastName: nextUser.lastName,
      profileImage: nextUser.profileImage || '',
    }
    writeStoredUser(normalized)
    setUser(normalized)
  }

  const updateUser = (patch) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch }
      writeStoredUser(next)
      return next
    })
  }

  const signOut = () => {
    writeStoredUser(null)
    setUser(null)
    window.dispatchEvent(new CustomEvent('user-signed-out'))
    window.dispatchEvent(new CustomEvent('cart-changed', { detail: { count: 0 } }))
  }

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((me) => {
        if (!active) return
        if (!me || !me.userId || !me.role) {
          writeStoredUser(null)
          setUser(null)
          return
        }
        const normalized = {
          userId: me.userId,
          role: me.role,
          firstName: me.firstName || '',
          lastName: me.lastName || '',
          profileImage: me.profileImage || '',
        }
        writeStoredUser(normalized)
        setUser(normalized)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onExpired = () => {
      writeStoredUser(null)
      setUser(null)
      window.dispatchEvent(new CustomEvent('user-signed-out'))
      window.dispatchEvent(new CustomEvent('cart-changed', { detail: { count: 0 } }))
      navigate('/auth', { replace: true })
    }
    window.addEventListener('session-expired', onExpired)
    return () => window.removeEventListener('session-expired', onExpired)
  }, [navigate])

  return (
    <SessionContext.Provider value={{ user, signIn, updateUser, signOut }}>
      {children}
    </SessionContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useSession() {
  return useContext(SessionContext)
}
```[cite: 13, 17, 22]

#### `frontend/src/app/Shell.jsx`
```jsx
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { logoutUser } from '../auth/api'
import { initialsOf, siteName } from '../shared/format'
import { BrandMark, Icon } from '../shared/Icon'
import { useSession } from '../shared/Session'
import { viewCart } from '../shopping/api'
import './Shell.css'

const CLIENT_LINKS = [
  { to: '/books', label: 'Books', icon: 'book' },
  { to: '/cart', label: 'Cart', icon: 'cart', badge: true },
  { to: '/orders', label: 'My orders', icon: 'orders' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

const ADMIN_LINKS = [
  { to: '/books', label: 'Books', icon: 'book' },
  { to: '/admin/publishers', label: 'Publishers', icon: 'publisher' },
  { to: '/admin/publisher-orders', label: 'Publisher orders', icon: 'orders' },
  { to: '/admin/customers', label: 'Customers', icon: 'customers' },
  { to: '/admin/reports', label: 'Reports', icon: 'reports' },
  { to: '/admin/requests', label: 'Admin requests', icon: 'requests' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

function isLinkActive(to, pathname) {
  if (pathname === to || pathname.startsWith(`${to}/`)) return true
  if (to === '/books' && pathname.startsWith('/admin/books/')) return true
  if (to === '/cart' && (pathname === '/checkout' || pathname.startsWith('/checkout/'))) return true
  if (to === '/orders' && pathname.startsWith('/order-confirmation/')) return true
  if (to === '/admin/customers' && pathname.startsWith('/admin/orders/')) return true
  return false
}

export function Shell({ children }) {
  const { user, signOut } = useSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuPath, setMenuPath] = useState(null)
  const [cartCount, setCartCount] = useState(0)
  const [bumping, setBumping] = useState(false)
  const [loadingBar, setLoadingBar] = useState(false)
  const drawerRef = useRef(null)
  const menuBtnRef = useRef(null)
  const bumpTimerRef = useRef(0)
  const navOpen = menuPath === pathname
  const links = user?.role === 'Admin' ? ADMIN_LINKS : CLIENT_LINKS

  useEffect(() => {
    if (user?.role === 'Client') {
      viewCart().then((d) => setCartCount(d.items?.length || 0)).catch(() => {})
    } else {
      setCartCount(0)
    }
  }, [user?.role])

  useEffect(() => {
    const onCart = (e) => {
      if (typeof e.detail?.count === 'number') setCartCount(e.detail.count)
      setBumping(true)
      window.clearTimeout(bumpTimerRef.current)
      bumpTimerRef.current = window.setTimeout(() => setBumping(false), 200)
    }
    const onLoading = (e) => setLoadingBar(Boolean(e.detail?.active))
    window.addEventListener('cart-changed', onCart)
    window.addEventListener('api-loading', onLoading)
    return () => {
      window.clearTimeout(bumpTimerRef.current)
      window.removeEventListener('cart-changed', onCart)
      window.removeEventListener('api-loading', onLoading)
    }
  }, [])

  useEffect(() => {
    if (!navOpen) return
    const drawer = drawerRef.current
    const menuBtn = menuBtnRef.current
    const selector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    drawer?.querySelectorAll(selector)?.[0]?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuPath(null)
        menuBtn?.focus()
        return
      }
      if (e.key !== 'Tab' || !drawer) return
      const items = Array.from(drawer.querySelectorAll(selector))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (menuBtn?.isConnected) menuBtn.focus()
    }
  }, [navOpen])

  const activeIdx = links.findIndex((item) => isLinkActive(item.to, pathname))

  const handleSignOut = async () => {
    await logoutUser().catch(() => {})
    signOut()
    navigate('/auth', { replace: true })
  }

  const sidebar = (
    <div className="obs-sidebar__inner">
      <div className="obs-brand">
        <BrandMark size={28} className="obs-brand__mark" />
        <span className="obs-brand__name font-display">{siteName}</span>
      </div>
      <nav className="obs-nav" aria-label="Primary">
        {activeIdx >= 0 && (
          <span className="obs-nav__indicator" aria-hidden="true" style={{ transform: `translateY(${activeIdx * 48}px)` }} />
        )}
        {links.map((item, idx) => (
          <NavLink key={item.to} to={item.to} data-cart-target={item.badge ? 'true' : undefined} aria-current={idx === activeIdx ? 'page' : undefined} className={`obs-nav__item ${idx === activeIdx ? 'is-active' : ''}`}>
            <span className="obs-nav__left"><Icon name={item.icon} size={20} /><span>{item.label}</span></span>
            {item.badge && <span className={`obs-nav__badge tabular ${bumping ? 'is-bumping' : ''}`}>{cartCount}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="obs-sidebar__foot">
        {user && (
          <div className="obs-user">
            {user.profileImage ? (
              <img src={`/uploads/${user.profileImage}`} alt="" className="obs-user__avatar" />
            ) : (
              <span className="obs-user__initials" aria-hidden="true">{initialsOf(user.firstName, user.lastName)}</span>
            )}
            <div className="obs-user__meta">
              <div className="obs-user__name">{user.firstName} {user.lastName}</div>
              <div className="obs-user__role">{user.role}</div>
            </div>
          </div>
        )}
        <button type="button" className="obs-signout" onClick={handleSignOut}>
          <Icon name="logout" size={16} /><span>Sign out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="obs-shell">
      <aside className="obs-sidebar">{sidebar}</aside>
      <header className="obs-topbar">
        <span className="obs-brand__name font-display">{siteName}</span>
        <button ref={menuBtnRef} type="button" className="obs-topbar__menu" aria-label="Open navigation menu" aria-expanded={navOpen} onClick={() => setMenuPath(pathname)}>
          <Icon name="menu" size={18} />
        </button>
      </header>
      {navOpen && (
        <div className="obs-nav-backdrop" role="presentation" onClick={() => setMenuPath(null)}>
          <div ref={drawerRef} className="obs-nav-drawer" role="dialog" aria-modal="true" aria-label="Navigation" onClick={(e) => e.stopPropagation()}>
            <div className="obs-nav-drawer__head">
              <span className="font-display">{siteName}</span>
              <button type="button" className="obs-topbar__menu" aria-label="Close navigation menu" onClick={() => setMenuPath(null)}>
                <Icon name="x" size={18} />
              </button>
            </div>
            {sidebar}
          </div>
        </div>
      )}
      <div className="obs-stage">
        {loadingBar && <div className="obs-loading-bar" aria-hidden="true" />}
        <main key={pathname} className="obs-main route-enter">{children || <Outlet />}</main>
      </div>
    </div>
  )
}
```[cite: 17, 21]
