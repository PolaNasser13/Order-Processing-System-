<?php
// session set by Person 1 at sign in: $_SESSION['userId'] and $_SESSION['role'] ('Admin' or 'Client')
// every function returns the logged in user id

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
