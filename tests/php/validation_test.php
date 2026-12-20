<?php

declare(strict_types=1);

// Stub abort() if running standalone without http.php loaded.
if (!function_exists('abort')) {
    function abort(string $message, int $status = 400): never
    {
        throw new RuntimeException($message, $status);
    }
}

// Stub toInt() / toCents() if running standalone without http.php loaded.
if (!function_exists('toInt')) {
    function toInt($value): ?int
    {
        if (is_int($value)) {
            return $value;
        }
        if (is_string($value) && preg_match('/\A-?[0-9]+\z/', trim($value))) {
            return (int) trim($value);
        }
        return null;
    }
}

if (!function_exists('toCents')) {
    function toCents($value): int
    {
        if (is_int($value)) {
            return $value * 100;
        }
        if (is_float($value)) {
            return (int) round($value * 100);
        }
        if (is_string($value)) {
            $v = trim($value);
            if (!preg_match('/\A([0-9]+)(?:\.([0-9]{1,2}))?\z/', $v, $m)) {
                return 0;
            }
            $dollars = (int) $m[1];
            $cents = isset($m[2]) ? (int) str_pad($m[2], 2, '0') : 0;
            return $dollars * 100 + $cents;
        }
        return 0;
    }
}

require_once __DIR__ . '/../../backend/core/validation.php';

$passed = 0;
$failed = 0;

function assertThrows400(string $name, callable $fn): void
{
    global $passed, $failed;
    try {
        $fn();
        $failed++;
        echo "[FAIL] {$name}: expected 400 exception, got none\n";
    } catch (RuntimeException $e) {
        if ($e->getCode() === 400) {
            $passed++;
            echo "[PASS] {$name}\n";
        } else {
            $failed++;
            echo "[FAIL] {$name}: expected status 400, got {$e->getCode()} ({$e->getMessage()})\n";
        }
    }
}

function assertEquals(string $name, $expected, $actual): void
{
    global $passed, $failed;
    if ($expected === $actual) {
        $passed++;
        echo "[PASS] {$name}\n";
    } else {
        $failed++;
        echo "[FAIL] {$name}: expected " . var_export($expected, true) . ', got ' . var_export($actual, true) . "\n";
    }
}

// Helper for valid Luhn card numbers (Visa test-like 16-digit generator)
function makeLuhn(string $prefixWithoutCheck): string
{
    $sum = 0;
    $double = true;
    for ($i = strlen($prefixWithoutCheck) - 1; $i >= 0; $i--) {
        $d = (int) $prefixWithoutCheck[$i];
        if ($double) {
            $d *= 2;
            if ($d > 9) {
                $d -= 9;
            }
        }
        $sum += $d;
        $double = !$double;
    }
    $check = (10 - ($sum % 10)) % 10;
    return $prefixWithoutCheck . (string) $check;
}

// 1. ISBN boundaries: 12 vs 13 digits, prefix mode, non-digits
assertThrows400('ISBN exact rejects 12 digits', fn() => cleanIsbn('123456789012', true, true));
assertEquals('ISBN exact accepts 13 digits', '9780134685991', cleanIsbn('9780134685991', true, true));
assertEquals('ISBN prefix accepts 12 digits', '123456789012', cleanIsbn('123456789012', false, false));
assertThrows400('ISBN rejects letters', fn() => cleanIsbn('978013468599A', true, true));

// 2. Year boundaries: 1449 vs 1450 vs future+2
assertThrows400('Year rejects 1449', fn() => cleanYear(1449, true));
assertEquals('Year accepts 1450', 1450, cleanYear(1450, true));
$maxYear = (int) date('Y') + 1;
assertEquals('Year accepts current+1', $maxYear, cleanYear($maxYear, true));
assertThrows400('Year rejects current+2', fn() => cleanYear($maxYear + 1, true));

// 3. Price boundaries
assertThrows400('Price rejects 0', fn() => cleanPrice('0', true));
assertEquals('Price accepts 12.5', '12.50', cleanPrice('12.5', true));
assertThrows400('Price rejects > 99999.99', fn() => cleanPrice('100000.00', true));

// 4. Card number (Luhn + separators)
$validCard = makeLuhn('411111111111111');
$invalidCard = substr($validCard, 0, -1) . (((int) substr($validCard, -1) + 1) % 10);
assertEquals('Card accepts valid Luhn with spaces/dashes', $validCard, cleanCardNumber(
    substr($validCard, 0, 4) . '-' . substr($validCard, 4, 4) . ' ' . substr($validCard, 8, 4) . '-' . substr($validCard, 12, 4)
));
assertThrows400('Card rejects invalid Luhn', fn() => cleanCardNumber($invalidCard));
assertThrows400('Card rejects short number', fn() => cleanCardNumber('123456789012'));

// 5. Expiry boundaries: expired vs current month vs future
$nowYear = (int) date('Y');
$nowMonth = (int) date('n');
$currentExpiry = sprintf('%02d/%02d', $nowMonth, $nowYear % 100);
assertEquals('Expiry accepts current month', $currentExpiry, cleanExpiry($currentExpiry));

if ($nowMonth > 1) {
    $prevExpiry = sprintf('%02d/%02d', $nowMonth - 1, $nowYear % 100);
    assertThrows400('Expiry rejects previous month', fn() => cleanExpiry($prevExpiry));
} else {
    $prevExpiry = sprintf('12/%02d', ($nowYear - 1) % 100);
    assertThrows400('Expiry rejects December of previous year', fn() => cleanExpiry($prevExpiry));
}

assertThrows400('Expiry rejects invalid format', fn() => cleanExpiry('2027-12'));

// 6. Date & DateRange
assertEquals('DateRange accepts equal start/end', ['startDate' => '2026-12-01', 'endDate' => '2026-12-01'], cleanDateRange('2026-12-01', '2026-12-01'));
assertThrows400('DateRange rejects end < start', fn() => cleanDateRange('2026-12-20', '2026-12-01'));
assertThrows400('Date rejects Feb 30', fn() => cleanDate('2026-02-30'));

// 7. likeEscape & search text
assertEquals('likeEscape escapes %, _, \\', '100\\%\\_\\\\', likeEscape('100%_\\'));
assertEquals('cleanText search allows @ and .', 'alice@example.com', cleanText('alice@example.com', 'Query', false, 100, true));

echo "\nSummary: {$passed} passed, {$failed} failed.\n";
exit($failed > 0 ? 1 : 0);