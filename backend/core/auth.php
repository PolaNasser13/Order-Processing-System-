<?php
function requireLogin()
{
    if (empty($_SESSION['userId'])) {
        fail('Please sign in first', 401);
    }

    return $_SESSION['userId'];
}

function requireClient()
{
    $userId = requireLogin();

    if ($_SESSION['role'] !== 'Client') {
        fail('Clients only', 403);
    }

    return $userId;
}

function requireAdmin()
{
    $userId = requireLogin();

    if ($_SESSION['role'] !== 'Admin') {
        fail('Admins only', 403);
    }

    return $userId;
}
