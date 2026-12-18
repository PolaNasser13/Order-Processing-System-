<?php
// every endpoint requires this file first
ini_set('display_errors', 0);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/http.php';
require_once __DIR__ . '/auth.php';

session_start();
header('Content-Type: application/json; charset=utf-8');

set_exception_handler(function ($e) {
    error_log($e->getMessage());
    fail('Server error', 500);
});
