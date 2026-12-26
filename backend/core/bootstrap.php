<?php
ini_set('display_errors', 0);
date_default_timezone_set('Africa/Cairo');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/http.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/validation.php';
require_once __DIR__ . '/upload.php';

set_error_handler(function ($severity, $message, $file, $line) {
    if (!(error_reporting() & $severity)) {
        return false;
    }

    throw new ErrorException($message, 0, $severity, $file, $line);
});

set_exception_handler(function ($e) {
    try {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
    } catch (Throwable $ignored) {
    }

    if ($e instanceof PDOException) {
        $sqlState = $e->errorInfo[0] ?? $e->getCode();
        $driverCode = (int) ($e->errorInfo[1] ?? 0);

        if ($sqlState === '45000') {
            fail($e->errorInfo[2] ?? $e->getMessage(), 409);
        }
        if ($driverCode === 1062) {
            fail('Already exists', 409);
        }
        if ($driverCode === 1213 || $driverCode === 1205) {
            fail('Please try again', 409);
        }
    }

    if ($e instanceof RuntimeException && $e->getCode() >= 400 && $e->getCode() <= 499) {
        fail($e->getMessage(), $e->getCode());
    }

    error_log($e->getMessage());
    fail('Server error', 500);
});

ini_set('session.use_strict_mode', 1);
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();
