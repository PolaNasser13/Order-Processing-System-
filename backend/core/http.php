<?php
function send($success, $message, $data, $status)
{
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}

function ok($data = null, $message = 'Done')
{
    if ($data === null) {
        $data = new stdClass();
    }

    send(true, $message, $data, 200);
}

function fail($message, $status = 400)
{
    send(false, $message, new stdClass(), $status);
}

function abort($message, $status = 400)
{
    throw new RuntimeException($message, $status);
}

function requireMethod($method)
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        fail('Method not allowed', 405);
    }
}

function jsonInput()
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
        abort('Invalid JSON', 400);
    }

    return $data;
}

function requestInput()
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'multipart/form-data') === 0) {
        return $_POST;
    }

    return jsonInput();
}

function toInt($value)
{
    if (is_int($value)) {
        return $value;
    }

    if (is_string($value) && preg_match('/\A(0|[1-9][0-9]*)\z/', $value)) {
        $intValue = (int) $value;
        if ((string) $intValue === $value) {
            return $intValue;
        }
    }

    return null;
}

function toCents($decimalString)
{
    $str = trim((string) $decimalString);
    if (!preg_match('/\A(-?)([0-9]+)(?:\.([0-9]{1,2}))?\z/', $str, $parts)) {
        abort('Invalid money amount', 400);
    }

    $cents = ((int) $parts[2]) * 100 + (int) str_pad($parts[3] ?? '', 2, '0');
    return $parts[1] === '-' ? -$cents : $cents;
}

function fromCents($cents)
{
    return round($cents / 100, 2);
}
