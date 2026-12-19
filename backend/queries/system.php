<?php
function dbPing()
{
    db()->query('SELECT 1');
    return ['status' => 'alive'];
}
