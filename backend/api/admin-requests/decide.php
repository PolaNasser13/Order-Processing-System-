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
