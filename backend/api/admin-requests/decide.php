<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/users.php';

requireMethod('POST');
$adminId = requireAdmin();
$in = requestInput();

$requestId = cleanInt($in['requestId'] ?? null, 'Request ID', 1, 4294967295);
$decision = cleanEnum($in['decision'] ?? '', ['Approved', 'Rejected'], 'Decision');
$note = cleanText($in['decisionNote'] ?? '', 'Decision note', false, 200);

$result = decideAdminRequest($requestId, $adminId, $decision, $note);
ok($result, 'Request ' . $decision . '.');
