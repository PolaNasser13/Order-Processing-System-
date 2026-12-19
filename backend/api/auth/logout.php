<?php
require __DIR__ . '/../../core/bootstrap.php';
require __DIR__ . '/../../queries/cart.php';

requireMethod('POST');

if (currentUserId() > 0 && currentRole() === 'Client') {
    clearCartForUser(currentUserId());
}

logoutSession();
ok(null, 'Signed out.');
