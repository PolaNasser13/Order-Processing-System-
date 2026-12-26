<?php
function db()
{
    static $pdo = null;

    if ($pdo === null) {
        $offset = (new DateTime('now', new DateTimeZone('Africa/Cairo')))->format('P');
        $pdo = new PDO('mysql:host=localhost;dbname=OrderProcessingSystem;charset=utf8mb4', 'root', '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET sql_mode='STRICT_ALL_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,NO_ENGINE_SUBSTITUTION', time_zone='$offset'",
        ]);
    }

    return $pdo;
}
