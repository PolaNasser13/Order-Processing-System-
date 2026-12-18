<?php
function send($success, $message, $data, $status)
{
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

function ok($data = [], $message = 'Done')
{
    send(true, $message, $data, 200);
}

function fail($message, $status = 400)
{
    send(false, $message, [], $status);
}

function requireMethod($method)
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        fail('Method not allowed', 405);
    }
}

// body sent by React as JSON
function jsonInput()
{
    return json_decode(file_get_contents('php://input'), true) ?? [];
}
