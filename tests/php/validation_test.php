<?php
date_default_timezone_set('Africa/Cairo');
require_once __DIR__ . '/../../backend/core/http.php';
require_once __DIR__ . '/../../backend/core/validation.php';

$passed = 0;
$failed = 0;

function assertPass($name, $fn)
{
    global $passed, $failed;
    try {
        $fn();
        echo 'PASS: ' . $name . PHP_EOL;
        $passed++;
    } catch (Throwable $e) {
        echo 'FAIL: ' . $name . ' (' . $e->getMessage() . ')' . PHP_EOL;
        $failed++;
    }
}

function assertReject($name, $fn)
{
    global $passed, $failed;
    try {
        $fn();
        echo 'FAIL: ' . $name . ' (expected 400 exception)' . PHP_EOL;
        $failed++;
    } catch (RuntimeException $e) {
        if ($e->getCode() === 400) {
            echo 'PASS: ' . $name . PHP_EOL;
            $passed++;
        } else {
            echo 'FAIL: ' . $name . ' (expected code 400, got ' . $e->getCode() . ')' . PHP_EOL;
            $failed++;
        }
    }
}

function assertEq($name, $actual, $expected)
{
    global $passed, $failed;
    if ($actual === $expected) {
        echo 'PASS: ' . $name . PHP_EOL;
        $passed++;
    } else {
        echo 'FAIL: ' . $name . ' (expected ' . var_export($expected, true) . ', got ' . var_export($actual, true) . ')' . PHP_EOL;
        $failed++;
    }
}

assertPass('username valid signup', function () {
    cleanUsername('abc');
    cleanUsername('Alex_Book.1-2');
    cleanUsername('a' . str_repeat('b', 19));
});
assertReject('username too short signup', function () { cleanUsername('ab'); });
assertReject('username too long', function () { cleanUsername('a' . str_repeat('b', 20)); });
assertReject('username starts with digit', function () { cleanUsername('1abc'); });
assertReject('username array input', function () { cleanUsername(['abc']); });
assertReject('username null input', function () { cleanUsername(null); });
assertReject('username int input', function () { cleanUsername(123); });
assertPass('username signin single char', function () { cleanUsername('a', 'signin'); });

assertPass('password valid boundary 8 and 64', function () {
    cleanPassword('12345678');
    cleanPassword(str_repeat('A', 64));
});
assertReject('password 7 chars signup', function () { cleanPassword('1234567'); });
assertReject('password 65 chars', function () { cleanPassword(str_repeat('A', 65)); });
assertReject('password contains space', function () { cleanPassword('Pass word1'); });
assertReject('password non-ascii', function () { cleanPassword('Passwörd1'); });
assertReject('password array', function () { cleanPassword(['Pass@123']); });
assertPass('password signin 1 char', function () { cleanPassword('x', 'signin'); });

assertPass('email valid', function () {
    cleanEmail('name.tag+1@example.com');
    cleanEmail('a@b.co');
});
assertReject('email double dot local', function () { cleanEmail('a..b@example.com'); });
assertReject('email leading dot local', function () { cleanEmail('.a@example.com'); });
assertReject('email trailing dash domain', function () { cleanEmail('a@b-.com'); });
assertReject('email short tld', function () { cleanEmail('a@b.c'); });
assertReject('email too long', function () { cleanEmail(str_repeat('a', 110) . '@example.com'); });
assertReject('email array', function () { cleanEmail(['a@b.com']); });

assertEq('name collapses spaces', cleanName('  Mary   Ann  '), 'Mary Ann');
assertReject('name rejects digits', function () { cleanName('Ali 2'); });
assertReject('name rejects 51 chars', function () { cleanName(str_repeat('a', 51)); });
assertReject('name rejects non-string', function () { cleanName(12345); });

assertPass('phone valid 10 and 15', function () {
    cleanPhone('0100000001');
    cleanPhone('010000000000001');
});
assertReject('phone 9 digits', function () { cleanPhone('010000001'); });
assertReject('phone 16 digits', function () { cleanPhone('0100000000000001'); });
assertReject('phone non-digits', function () { cleanPhone('010-000-0001'); });

assertPass('address valid 5 and 200', function () {
    cleanAddress('12 St');
    cleanAddress(str_repeat('A', 200));
});
assertReject('address 4 chars', function () { cleanAddress('12 S'); });
assertReject('address 201 chars', function () { cleanAddress(str_repeat('A', 201)); });
assertReject('address angle brackets', function () { cleanAddress('12 St <script>'); });

assertPass('text search mode allows % _ @', function () {
    cleanText('100% _test @user', 'Search', true, 100, true);
});
assertReject('text normal mode rejects %', function () {
    cleanText('100%', 'Title', true, 200, false);
});
assertReject('text huge string', function () {
    cleanText(str_repeat('a', 201), 'Title', true, 200);
});
assertReject('text array', function () {
    cleanText(['hello'], 'Title');
});

assertPass('isbn exact 13 digits', function () { cleanIsbn('9780000000001', true); });
assertReject('isbn 12 digits exact', function () { cleanIsbn('978000000000', true); });
assertReject('isbn 14 digits exact', function () { cleanIsbn('97800000000012', true); });
assertPass('isbn prefix 12 digits', function () { cleanIsbn('978000000000', false); });
assertReject('isbn prefix 14 digits', function () { cleanIsbn('97800000000012', false); });
assertReject('isbn letters', function () { cleanIsbn('978000000000a', true); });

$nextYear = (int) date('Y') + 1;
assertEq('year 1450 valid', cleanYear('1450'), 1450);
assertEq('year nextYear valid', cleanYear((string) $nextYear), $nextYear);
assertEq('year empty optional null', cleanYear(''), null);
assertReject('year 1449 rejected', function () { cleanYear('1449'); });
assertReject('year too far rejected', function () use ($nextYear) { cleanYear((string) ($nextYear + 1)); });
assertReject('year array rejected', function () { cleanYear([2020]); });

assertEq('price valid decimal', cleanPrice('19.99'), '19.99');
assertEq('price valid int boundary', cleanPrice('99999.99'), '99999.99');
assertReject('price zero', function () { cleanPrice('0'); });
assertReject('price negative', function () { cleanPrice('-1'); });
assertReject('price over max', function () { cleanPrice('100000.00'); });
assertReject('price 3 decimals', function () { cleanPrice('12.345'); });
assertReject('price bool', function () { cleanPrice(true); });

assertEq('cleanInt 0', cleanInt('0', 'Stock', 0, 100000), 0);
assertEq('cleanInt int', cleanInt(42, 'Qty', 1, 100000), 42);
assertReject('cleanInt float', function () { cleanInt(1.5, 'Qty', 1, 100000); });
assertReject('cleanInt trailing text', function () { cleanInt('2abc', 'Qty', 1, 100000); });
assertReject('cleanInt overflow', function () { cleanInt('99999999999999999999', 'Qty', 1, 100000); });
assertReject('cleanInt leading zero', function () { cleanInt('01', 'Qty', 1, 100000); });
assertReject('cleanInt array', function () { cleanInt([], 'Qty', 1, 100000); });

assertEq('toCents string', toCents('12.50'), 1250);
assertEq('toCents single decimal', toCents('12.5'), 1250);
assertEq('toCents int string', toCents('12'), 1200);
assertEq('fromCents 1250', fromCents(1250), 12.5);
assertEq('toInt rejects bool', toInt(true), null);
assertEq('toInt rejects float', toInt(2.0), null);

assertPass('category valid', function () { cleanCategory('Science'); cleanCategory('', false); });
assertReject('category invalid', function () { cleanCategory('Fiction'); });
assertReject('enum invalid', function () { cleanEnum('admin', ['Admin', 'Client'], 'Role'); });

assertPass('date valid', function () { cleanDate('2026-02-28'); });
assertReject('date invalid feb 29 non-leap', function () { cleanDate('2026-02-29'); });
assertPass('dateRange valid', function () { cleanDateRange('2026-01-01', '2026-01-31'); });
assertReject('dateRange reversed', function () { cleanDateRange('2026-02-01', '2026-01-31'); });

assertPass('card valid 16 digits', function () { cleanCardNumber('4111 1111-1111 1111'); });
assertPass('card valid 15 digits amex', function () { cleanCardNumber('378282246310005'); });
assertPass('card valid 13 digits', function () { cleanCardNumber('4111111111119'); });
assertPass('card valid 19 digits', function () { cleanCardNumber('4111111111111111110'); });
assertReject('card invalid luhn', function () { cleanCardNumber('4111111111111112'); });
assertReject('card 12 digits', function () { cleanCardNumber('411111111118'); });
assertReject('card 20 digits', function () { cleanCardNumber('41111111111111111112'); });
assertReject('card non-string', function () { cleanCardNumber(4111111111111111); });

$nowMonth = (int) date('n');
$nowYear = (int) date('Y');
$curExp = sprintf('%02d/%02d', $nowMonth, $nowYear % 100);
$nextTs = mktime(0, 0, 0, $nowMonth + 1, 1, $nowYear);
$prevTs = mktime(0, 0, 0, $nowMonth - 1, 1, $nowYear);
$nextExp = sprintf('%02d/%02d', (int) date('n', $nextTs), (int) date('Y', $nextTs) % 100);
$prevExp = sprintf('%02d/%02d', (int) date('n', $prevTs), (int) date('Y', $prevTs) % 100);
assertPass('expiry current month valid', function () use ($curExp) { cleanExpiry($curExp); });
assertPass('expiry next month valid', function () use ($nextExp) { cleanExpiry($nextExp); });
assertReject('expiry last month invalid', function () use ($prevExp) { cleanExpiry($prevExp); });
assertReject('expiry month 00', function () { cleanExpiry('00/30'); });
assertReject('expiry month 13', function () { cleanExpiry('13/30'); });
assertReject('expiry bad format', function () { cleanExpiry('1/30'); });
assertReject('expiry array', function () { cleanExpiry(['12/30']); });

assertEq('likeEscape escapes special chars', likeEscape('a\\b%c_d'), 'a\\\\b\\%c\\_d');

echo 'TOTAL: ' . ($passed + $failed) . ', PASSED: ' . $passed . ', FAILED: ' . $failed . PHP_EOL;
exit($failed > 0 ? 1 : 0);
