<?php
// shared connection, XAMPP defaults (root, no password)
function db()
{
    static $pdo = null;

    if ($pdo === null) {
        $pdo = new PDO('mysql:host=localhost;dbname=OrderProcessingSystem;charset=utf8mb4', 'root', '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }

    return $pdo;
}
