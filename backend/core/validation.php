<?php
function requireTextValue($value, $label)
{
    if (!is_string($value)) {
        abort($label . ' must be text.', 400);
    }

    return $value;
}

function cleanUsername($value, $mode = 'signup')
{
    $v = trim(requireTextValue($value, 'Username'));
    if ($v === '') {
        abort('Username is required.', 400);
    }
    if (!preg_match('/\A[A-Za-z][A-Za-z0-9_.-]*\z/', $v)) {
        abort('Start with a letter; use English letters, digits, _, ., or -.', 400);
    }
    if ($mode === 'signup' && strlen($v) < 3) {
        abort('Use at least 3 characters.', 400);
    }
    if (strlen($v) > 20) {
        abort('Use at most 20 characters.', 400);
    }

    return $v;
}

function cleanPassword($value, $mode = 'signup')
{
    $v = requireTextValue($value, 'Password');
    if ($v === '') {
        abort('Password is required.', 400);
    }
    if (!preg_match('/\A[\x21-\x7E]+\z/', $v)) {
        abort('Use printable English characters with no spaces.', 400);
    }
    if ($mode === 'signup' && strlen($v) < 8) {
        abort('Use at least 8 characters.', 400);
    }
    if (strlen($v) > 64) {
        abort('Use at most 64 characters.', 400);
    }

    return $v;
}

function cleanEmail($value)
{
    $msg = 'Enter a valid email address, like name@example.com';
    $v = trim(requireTextValue($value, 'Email'));
    if ($v === '') {
        abort('Email address is required.', 400);
    }
    if (strlen($v) > 120 || !preg_match('/\A[\x21-\x7E]+\z/', $v)) {
        abort($msg, 400);
    }

    $parts = explode('@', $v);
    if (count($parts) !== 2) {
        abort($msg, 400);
    }

    $local = $parts[0];
    $domain = $parts[1];
    if ($local === '' || strlen($local) > 64 || !preg_match('/\A[A-Za-z0-9._%+-]+\z/', $local)) {
        abort($msg, 400);
    }
    if ($local[0] === '.' || $local[strlen($local) - 1] === '.' || strpos($local, '..') !== false) {
        abort($msg, 400);
    }
    if ($domain === '' || strpos($domain, '.') === false || $domain[0] === '.' || $domain[strlen($domain) - 1] === '.' || strpos($domain, '..') !== false) {
        abort($msg, 400);
    }

    $labels = explode('.', $domain);
    foreach ($labels as $label) {
        if ($label === '' || strlen($label) > 63 || !preg_match('/\A[A-Za-z0-9-]+\z/', $label) || $label[0] === '-' || $label[strlen($label) - 1] === '-') {
            abort($msg, 400);
        }
    }
    if (!preg_match('/\A[A-Za-z]{2,}\z/', $labels[count($labels) - 1])) {
        abort($msg, 400);
    }

    return $v;
}

function cleanName($value, $label = 'Name')
{
    $v = trim(preg_replace('/\s+/', ' ', requireTextValue($value, $label)));
    if ($v === '') {
        abort($label . ' is required.', 400);
    }
    if (!preg_match('/\A[A-Za-z\x{0621}-\x{0652} \'.-]+\z/u', $v)) {
        abort($label . ' must use English or Arabic letters, spaces, hyphens, apostrophes, or dots.', 400);
    }
    if (mb_strlen($v) > 50) {
        abort($label . ' must be 50 characters or fewer.', 400);
    }

    return $v;
}

function cleanPhone($value)
{
    $v = trim(requireTextValue($value, 'Phone'));
    if ($v === '') {
        abort('Phone number is required.', 400);
    }
    if (!preg_match('/\A[0-9]+\z/', $v)) {
        abort('Digits only.', 400);
    }
    if (strlen($v) < 10 || strlen($v) > 15) {
        abort('Enter 10 to 15 digits.', 400);
    }

    return $v;
}

function cleanAddress($value, $label = 'Address')
{
    $v = trim(requireTextValue($value, $label));
    if ($v === '') {
        abort($label . ' is required.', 400);
    }
    if (!preg_match('/\A[A-Za-z0-9\x{0600}-\x{06FF} .,:;\'"!?&()\-\/#+]+\z/u', $v)) {
        abort('Use English or Arabic characters only.', 400);
    }
    if (mb_strlen($v) < 5) {
        abort('Use at least 5 characters.', 400);
    }
    if (mb_strlen($v) > 200) {
        abort('Use at most 200 characters.', 400);
    }

    return $v;
}

function cleanText($value, $label = 'Text', $required = true, $max = 200, $search = false)
{
    $v = trim(requireTextValue($value, $label));
    if ($v === '') {
        if ($required) {
            abort($label . ' is required.', 400);
        }
        return '';
    }

    $pattern = $search
        ? '/\A[A-Za-z0-9\x{0600}-\x{06FF} .,:;\'"!?&()\-\/#+@_%]+\z/u'
        : '/\A[A-Za-z0-9\x{0600}-\x{06FF} .,:;\'"!?&()\-\/#+]+\z/u';

    if (!preg_match($pattern, $v)) {
        abort('Use English or Arabic characters only.', 400);
    }
    if (mb_strlen($v) > $max) {
        abort($label . ' must be ' . $max . ' characters or fewer.', 400);
    }

    return $v;
}

function cleanIsbn($value, $exact = true, $required = true)
{
    $v = trim(requireTextValue($value, 'ISBN'));
    if ($v === '') {
        if ($required) {
            abort('ISBN is required.', 400);
        }
        return '';
    }
    if (!preg_match('/\A[0-9]+\z/', $v)) {
        abort('Digits only.', 400);
    }
    if ($exact && strlen($v) !== 13) {
        abort('ISBN must be exactly 13 digits.', 400);
    }
    if (!$exact && strlen($v) > 13) {
        abort('ISBN must be at most 13 digits.', 400);
    }

    return $v;
}

function cleanYear($value, $required = false)
{
    if (is_int($value)) {
        $value = (string) $value;
    }

    $v = trim(requireTextValue($value, 'Publication year'));
    if ($v === '') {
        if ($required) {
            abort('Publication year is required.', 400);
        }
        return null;
    }
    if (!preg_match('/\A[0-9]{4}\z/', $v)) {
        abort('Enter a 4-digit year.', 400);
    }

    $year = (int) $v;
    $maxYear = (int) date('Y') + 1;
    if ($year < 1450 || $year > $maxYear) {
        abort('Enter a year from 1450 to ' . $maxYear . '.', 400);
    }

    return $year;
}

function cleanPrice($value, $required = true)
{
    if (is_int($value) || (is_float($value) && is_finite($value))) {
        $value = (string) $value;
    }

    $v = trim(requireTextValue($value, 'Price'));
    if ($v === '') {
        if ($required) {
            abort('Price is required.', 400);
        }
        return null;
    }
    if (!preg_match('/\A[0-9]+(?:\.[0-9]{1,2})?\z/', $v)) {
        abort('Enter a valid price with up to 2 decimals.', 400);
    }

    $cents = toCents($v);
    if ($cents <= 0) {
        abort('Price must be greater than 0.', 400);
    }
    if ($cents > 9999999) {
        abort('Price must be 99999.99 or less.', 400);
    }

    return number_format($cents / 100, 2, '.', '');
}

function cleanInt($value, $label = 'Value', $min = 0, $max = 100000)
{
    $intValue = toInt($value);
    if ($intValue === null) {
        abort($label . ' must be a whole number.', 400);
    }
    if ($intValue < $min || $intValue > $max) {
        abort($label . ' must be between ' . $min . ' and ' . $max . '.', 400);
    }

    return $intValue;
}

function cleanEnum($value, $allowed, $label = 'Value')
{
    if (!is_string($value) || !in_array($value, $allowed, true)) {
        abort('Invalid ' . strtolower($label) . '.', 400);
    }

    return $value;
}

function cleanCategory($value, $required = true)
{
    $v = requireTextValue($value, 'Category');
    if ($v === '' && !$required) {
        return '';
    }

    return cleanEnum($v, ['Science', 'Art', 'Religion', 'History', 'Geography'], 'Category');
}

function cleanDate($value, $label = 'Date', $required = true)
{
    $v = trim(requireTextValue($value, $label));
    if ($v === '') {
        if ($required) {
            abort($label . ' is required.', 400);
        }
        return '';
    }
    if (!preg_match('/\A([0-9]{4})-([0-9]{2})-([0-9]{2})\z/', $v, $parts)) {
        abort('Enter a valid ' . strtolower($label) . '.', 400);
    }
    if (!checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])) {
        abort('Enter a valid ' . strtolower($label) . '.', 400);
    }

    return $v;
}

function cleanDateRange($start, $end)
{
    $startDate = cleanDate($start, 'Start date');
    $endDate = cleanDate($end, 'End date');
    if ($endDate < $startDate) {
        abort('End date cannot be before start date.', 400);
    }

    return ['startDate' => $startDate, 'endDate' => $endDate];
}

function cleanCardNumber($value)
{
    if (!is_string($value)) {
        abort('Invalid card number', 400);
    }

    $digits = str_replace([' ', '-'], '', trim($value));
    if (!preg_match('/\A[0-9]{13,19}\z/', $digits)) {
        abort('Invalid card number', 400);
    }

    $sum = 0;
    $double = false;
    for ($i = strlen($digits) - 1; $i >= 0; $i--) {
        $digit = (int) $digits[$i];
        if ($double) {
            $digit = $digit * 2;
            if ($digit > 9) {
                $digit = $digit - 9;
            }
        }
        $sum = $sum + $digit;
        $double = !$double;
    }

    if ($sum % 10 !== 0) {
        abort('Invalid card number', 400);
    }

    return $digits;
}

function cleanExpiry($value)
{
    if (!is_string($value)) {
        abort('Invalid or expired card', 400);
    }

    $v = trim($value);
    if (!preg_match('/\A(0[1-9]|1[0-2])\/([0-9]{2})\z/', $v, $parts)) {
        abort('Invalid or expired card', 400);
    }

    $month = (int) $parts[1];
    $year = 2000 + (int) $parts[2];
    $thisYear = (int) date('Y');
    $thisMonth = (int) date('n');

    if ($year < $thisYear || ($year === $thisYear && $month < $thisMonth)) {
        abort('Invalid or expired card', 400);
    }

    return $v;
}

function likeEscape($value)
{
    return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
}
