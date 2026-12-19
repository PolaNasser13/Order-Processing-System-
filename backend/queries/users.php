<?php
function dummyPasswordHash()
{
    return '$2y$10$gS3gO6FU/3WkvhYeZEhGs.3DbZlZBoNytaOwypNQN3ADISHMcUOoO';
}

function findUserByUsername($username)
{
    $sql = 'SELECT UserID, Username, PasswordHash, FirstName, LastName, Email, Phone,
                   ShippingAddress, Role, ProfileImage, CreatedAt
            FROM Users
            WHERE Username = ?
            LIMIT 1';
    $stmt = db()->prepare($sql);
    $stmt->execute([$username]);
    $row = $stmt->fetch();

    return $row ?: null;
}

function findUserById($id)
{
    $sql = 'SELECT UserID, Username, FirstName, LastName, Email, Phone,
                   ShippingAddress, Role, ProfileImage, CreatedAt
            FROM Users
            WHERE UserID = ?
            LIMIT 1';
    $stmt = db()->prepare($sql);
    $stmt->execute([$id]);
    $row = $stmt->fetch();

    return $row ?: null;
}

function usernameOrEmailTaken($username, $email, $exceptUserId = 0)
{
    $sql = 'SELECT UserID FROM Users WHERE (Username = ? OR Email = ?)';
    $params = [$username, $email];
    if ($exceptUserId > 0) {
        $sql .= ' AND UserID <> ?';
        $params[] = $exceptUserId;
    }

    $stmt = db()->prepare($sql . ' LIMIT 1');
    $stmt->execute($params);
    if ($stmt->fetchColumn() !== false) {
        return true;
    }

    $reqSql = "SELECT RequestID FROM Admin_Registration_Requests
               WHERE Status = 'Pending' AND (Username = ? OR Email = ?)
               LIMIT 1";
    $reqStmt = db()->prepare($reqSql);
    $reqStmt->execute([$username, $email]);

    return $reqStmt->fetchColumn() !== false;
}

function adminRequestConflict($username, $email, $exceptRequestId = 0)
{
    $stmt = db()->prepare('SELECT UserID FROM Users WHERE Username = ? OR Email = ? LIMIT 1');
    $stmt->execute([$username, $email]);
    if ($stmt->fetchColumn() !== false) {
        return true;
    }

    $sql = 'SELECT RequestID FROM Admin_Registration_Requests WHERE (Username = ? OR Email = ?)';
    $params = [$username, $email];
    if ($exceptRequestId > 0) {
        $sql .= ' AND RequestID <> ?';
        $params[] = $exceptRequestId;
    }

    $reqStmt = db()->prepare($sql . ' LIMIT 1');
    $reqStmt->execute($params);

    return $reqStmt->fetchColumn() !== false;
}

function createClient($data)
{
    $sql = "INSERT INTO Users
                (Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Client', NULL)";
    $stmt = db()->prepare($sql);
    $stmt->execute([
        $data['username'],
        $data['passwordHash'],
        $data['firstName'],
        $data['lastName'],
        $data['email'],
        $data['phone'],
        $data['shippingAddress'],
    ]);

    return (int) db()->lastInsertId();
}

function createFirstAdminIfOpen($data)
{
    db()->beginTransaction();

    try {
        $stmt = db()->prepare(
            "SELECT SettingValue FROM System_Settings WHERE SettingKey = 'first_admin_created' FOR UPDATE"
        );
        $stmt->execute();
        $value = $stmt->fetchColumn();
        if ($value !== '0') {
            db()->rollBack();
            return 0;
        }

        if (usernameOrEmailTaken($data['username'], $data['email'])) {
            db()->rollBack();
            abort('Username or email is already in use.', 409);
        }

        $ins = db()->prepare(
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
        $userId = (int) db()->lastInsertId();

        $upd = db()->prepare(
            "UPDATE System_Settings SET SettingValue = '1' WHERE SettingKey = 'first_admin_created'"
        );
        $upd->execute();

        db()->commit();
        return $userId;
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function createAdminRequest($data)
{
    $sql = "INSERT INTO Admin_Registration_Requests
                (Username, PasswordHash, FirstName, LastName, Email, Phone, Status)
            VALUES (?, ?, ?, ?, ?, ?, 'Pending')";
    $stmt = db()->prepare($sql);
    $stmt->execute([
        $data['username'],
        $data['passwordHash'],
        $data['firstName'],
        $data['lastName'],
        $data['email'],
        $data['phone'],
    ]);

    return (int) db()->lastInsertId();
}

function findAdminRequestByUsername($username)
{
    $sql = 'SELECT RequestID, Username, PasswordHash, FirstName, LastName, Email, Phone,
                   Status, ReviewedBy, ReviewedAt, DecisionNote, CreatedAt
            FROM Admin_Registration_Requests
            WHERE Username = ?
            LIMIT 1';
    $stmt = db()->prepare($sql);
    $stmt->execute([$username]);
    $row = $stmt->fetch();

    return $row ?: null;
}

function listPendingAdminRequests()
{
    $sql = "SELECT RequestID AS requestId, Username AS username, FirstName AS firstName,
                   LastName AS lastName, Email AS email, Phone AS phone, Status AS status,
                   DecisionNote AS decisionNote, CreatedAt AS createdAt
            FROM Admin_Registration_Requests
            WHERE Status = 'Pending'
            ORDER BY CreatedAt ASC, RequestID ASC";
    $rows = db()->query($sql)->fetchAll();

    foreach ($rows as $i => $row) {
        $rows[$i]['requestId'] = (int) $row['requestId'];
        $rows[$i]['decisionNote'] = $row['decisionNote'] ?? '';
    }

    return $rows;
}

function decideAdminRequest($requestId, $adminId, $decision, $note)
{
    db()->beginTransaction();

    try {
        $stmt = db()->prepare(
            'SELECT RequestID, Username, PasswordHash, FirstName, LastName, Email, Phone, Status
             FROM Admin_Registration_Requests
             WHERE RequestID = ?
             FOR UPDATE'
        );
        $stmt->execute([$requestId]);
        $req = $stmt->fetch();
        if (!$req) {
            abort('Request not found.', 404);
        }
        if ($req['Status'] !== 'Pending') {
            abort('Request has already been decided.', 409);
        }

        $admin = findUserById($adminId);
        if ($admin && strcasecmp($req['Username'], $admin['Username']) === 0) {
            abort('You cannot review your own request.', 403);
        }

        $createdUserId = null;
        if ($decision === 'Approved') {
            try {
                $ins = db()->prepare(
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
                $createdUserId = (int) db()->lastInsertId();
            } catch (PDOException $e) {
                if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
                    abort('An Admin user with that username or email already exists.', 409);
                }
                throw $e;
            }
        }

        $upd = db()->prepare(
            'UPDATE Admin_Registration_Requests
             SET Status = ?, ReviewedBy = ?, ReviewedAt = NOW(), DecisionNote = ?
             WHERE RequestID = ?'
        );
        $upd->execute([$decision, $adminId, $note !== '' ? $note : null, $requestId]);

        db()->commit();
        return [
            'requestId' => (int) $req['RequestID'],
            'status' => $decision,
            'decisionNote' => $note,
            'createdUserId' => $createdUserId,
        ];
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function reapplyAdminRequest($requestId)
{
    db()->beginTransaction();

    try {
        $stmt = db()->prepare(
            'SELECT RequestID, Username, Email, Status
             FROM Admin_Registration_Requests
             WHERE RequestID = ?
             FOR UPDATE'
        );
        $stmt->execute([$requestId]);
        $req = $stmt->fetch();
        if (!$req) {
            abort('Request not found.', 404);
        }
        if ($req['Status'] !== 'Rejected') {
            abort('Only rejected requests can be reapplied.', 409);
        }
        if (adminRequestConflict($req['Username'], $req['Email'], $requestId)) {
            abort('Username or email is no longer available.', 409);
        }

        $upd = db()->prepare(
            "UPDATE Admin_Registration_Requests
             SET Status = 'Pending', ReviewedBy = NULL, ReviewedAt = NULL, DecisionNote = NULL
             WHERE RequestID = ?"
        );
        $upd->execute([$requestId]);

        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function updateUserProfile($userId, $data)
{
    db()->beginTransaction();

    try {
        $sql = 'UPDATE Users
                SET FirstName = ?, LastName = ?, Email = ?, Phone = ?, ShippingAddress = ?';
        $params = [
            $data['firstName'],
            $data['lastName'],
            $data['email'],
            $data['phone'],
            $data['shippingAddress'],
        ];

        if (!empty($data['passwordHash'])) {
            $sql .= ', PasswordHash = ?';
            $params[] = $data['passwordHash'];
        }

        $sql .= ' WHERE UserID = ?';
        $params[] = $userId;

        $stmt = db()->prepare($sql);
        $stmt->execute($params);

        if (isset($data['profileImage']) && $data['profileImage'] !== null) {
            setProfileImage($userId, $data['profileImage']);
        }

        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $e;
    }
}

function setProfileImage($userId, $path)
{
    $stmt = db()->prepare('UPDATE Users SET ProfileImage = ? WHERE UserID = ?');
    $stmt->execute([$path, $userId]);
}
