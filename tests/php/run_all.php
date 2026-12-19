<?php
date_default_timezone_set('Africa/Cairo');

$ROOT = realpath(__DIR__ . '/../..');
$BASE = 'http://localhost/OrderProcessingSystem/backend/api';
$HOST = 'http://localhost/OrderProcessingSystem';
$MYSQL = 'C:\\xampp\\mysql\\bin\\mysql.exe';
$MYSQLDUMP = 'C:\\xampp\\mysql\\bin\\mysqldump.exe';
$PHP = 'C:\\xampp\\php\\php.exe';
$PASS = 'Password@123';
$TMP = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'alexbook_tests_' . getmypid();
if (!is_dir($TMP)) {
    mkdir($TMP, 0777, true);
}

$PNG_BYTES = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
$JPG_BYTES = base64_decode('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=');
$WEBP_BYTES = base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=');
$GIF_BYTES = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');

$STATS = [];
$CURRENT_GROUP = 'INIT';
$START_TIME = microtime(true);
$FAILURES = [];
$USED_CARDS = [];
$UPLOADED_TO_CLEAN = [];
$SKIPPED = [];

function startGroup($name)
{
    global $CURRENT_GROUP, $STATS;
    $CURRENT_GROUP = $name;
    if (!isset($STATS[$name])) {
        $STATS[$name] = ['pass' => 0, 'fail' => 0];
    }
    echo '=== ' . $name . ' ===' . PHP_EOL;
}

function check($name, $cond, $detail = '')
{
    global $CURRENT_GROUP, $STATS, $FAILURES;
    if (!isset($STATS[$CURRENT_GROUP])) {
        $STATS[$CURRENT_GROUP] = ['pass' => 0, 'fail' => 0];
    }
    if ($cond) {
        $STATS[$CURRENT_GROUP]['pass']++;
        return true;
    }
    $STATS[$CURRENT_GROUP]['fail']++;
    $msg = '[' . $CURRENT_GROUP . '] FAIL: ' . $name . ($detail !== '' ? ' | ' . substr($detail, 0, 220) : '');
    $FAILURES[] = $msg;
    echo $msg . PHP_EOL;
    return false;
}

function skipItem($name, $reason)
{
    global $SKIPPED;
    $SKIPPED[] = $name . ': ' . $reason;
    echo 'SKIP: ' . $name . ' (' . $reason . ')' . PHP_EOL;
}

function jar($name)
{
    global $TMP;
    return $TMP . DIRECTORY_SEPARATOR . preg_replace('/[^A-Za-z0-9_-]/', '_', $name) . '.cookie';
}

function resetJar($name)
{
    $file = jar($name);
    if (file_exists($file)) {
        unlink($file);
    }
    return $file;
}

function tempFile($name, $bytes)
{
    global $TMP;
    $path = $TMP . DIRECTORY_SEPARATOR . $name;
    file_put_contents($path, $bytes);
    return $path;
}

function cookieValue($jarPath, $cookieName = 'PHPSESSID')
{
    if (!is_file($jarPath)) {
        return '';
    }
    foreach (file($jarPath) as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#') {
            if (strpos($line, '#HttpOnly_') !== 0) {
                continue;
            }
            $line = substr($line, strlen('#HttpOnly_'));
        }
        $parts = explode("\t", $line);
        if (count($parts) >= 7 && $parts[5] === $cookieName) {
            return $parts[6];
        }
    }
    return '';
}

function scanApiResponse($label, $res)
{
    $body = $res['raw'];
    $json = $res['json'];
    $valid = is_array($json)
        && array_key_exists('success', $json)
        && array_key_exists('message', $json)
        && array_key_exists('data', $json);
    check($label . ' envelope', $valid, 'status=' . $res['status'] . ' body=' . $body);
    $noHash = strpos($body, 'PasswordHash') === false && strpos($body, '$2y$') === false;
    check($label . ' no hash leak', $noHash, 'status=' . $res['status']);
    $noPhp = strpos($body, 'Warning:') === false
        && strpos($body, 'Notice:') === false
        && strpos($body, 'Fatal error') === false
        && strpos($body, 'Stack trace') === false
        && stripos($body, 'C:\\xampp') === false
        && stripos($body, 'C:/xampp') === false;
    check($label . ' no php error leak', $noPhp, 'status=' . $res['status'] . ' body=' . $body);
}

function call($method, $path, $body = null, $jarPath = null, $asForm = false, $rawBody = null, $headers = [], $baseOverride = null, $scan = true)
{
    global $BASE;
    $url = ($baseOverride !== null ? $baseOverride : $BASE) . $path;
    $ch = curl_init($url);
    $respHeaders = [];
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_HEADERFUNCTION, function ($ch, $line) use (&$respHeaders) {
        $respHeaders[] = trim($line);
        return strlen($line);
    });
    if ($jarPath !== null) {
        curl_setopt($ch, CURLOPT_COOKIEFILE, $jarPath);
        curl_setopt($ch, CURLOPT_COOKIEJAR, $jarPath);
    }
    $reqHeaders = $headers;
    if ($rawBody !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, $rawBody);
    } elseif ($body !== null) {
        if ($asForm) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        } else {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
            $reqHeaders[] = 'Content-Type: application/json';
        }
    }
    if (count($reqHeaders) > 0) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $reqHeaders);
    }
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($raw === false) {
        $raw = '';
    }
    $decoded = json_decode($raw, true);
    $res = [
        'status' => $status,
        'json' => is_array($decoded) ? $decoded : null,
        'raw' => $raw,
        'headers' => $respHeaders,
    ];
    if ($scan && $status !== 404 && strpos($path, '/api/') !== false || ($scan && $baseOverride === null && strpos($path, '.php') !== false && strpos($path, 'does-not-exist') === false && strpos($path, 'backend/') === false && strpos($path, 'uploads/') === false)) {
        if ($status !== 413 && strpos($raw, '{') === 0 || ($scan && $baseOverride === null && $path !== '/does-not-exist.php')) {
            scanApiResponse($method . ' ' . $path, $res);
        }
    }
    return $res;
}

function callRaw($url, $headers = [])
{
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 20);
    if (count($headers) > 0) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    }
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $ctype = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    curl_close($ch);
    return ['status' => $status, 'raw' => $raw === false ? '' : $raw, 'contentType' => $ctype];
}

function callParallel($requests)
{
    global $BASE;
    $mh = curl_multi_init();
    $handles = [];
    foreach ($requests as $idx => $req) {
        $ch = curl_init($BASE . $req['path']);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $req['method'] ?? 'POST');
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        if (!empty($req['jar'])) {
            curl_setopt($ch, CURLOPT_COOKIEFILE, $req['jar']);
            curl_setopt($ch, CURLOPT_COOKIEJAR, $req['jar']);
        }
        $headers = [];
        if (isset($req['body'])) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($req['body']));
            $headers[] = 'Content-Type: application/json';
        }
        if ($headers) {
            curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        }
        curl_multi_add_handle($mh, $ch);
        $handles[$idx] = $ch;
    }
    $running = null;
    do {
        $status = curl_multi_exec($mh, $running);
        if ($running) {
            curl_multi_select($mh, 0.2);
        }
    } while ($running > 0 && $status === CURLM_OK);
    $results = [];
    foreach ($handles as $idx => $ch) {
        $raw = curl_multi_getcontent($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $decoded = json_decode($raw ?: '', true);
        $res = ['status' => $code, 'json' => is_array($decoded) ? $decoded : null, 'raw' => $raw ?: '', 'headers' => []];
        scanApiResponse('PARALLEL ' . $requests[$idx]['path'], $res);
        $results[$idx] = $res;
        curl_multi_remove_handle($mh, $ch);
        curl_close($ch);
    }
    curl_multi_close($mh);
    return $results;
}

function sql($query)
{
    global $MYSQL;
    $cmd = '"' . $MYSQL . '" -u root -N -B OrderProcessingSystem -e ' . escapeshellarg($query);
    $out = [];
    $code = 0;
    exec($cmd, $out, $code);
    if ($code !== 0) {
        check('sql execution succeeded', false, 'cmd=' . $query);
    }
    return trim(implode("\n", $out));
}

function resetEmpty()
{
    global $ROOT;
    $out = [];
    $code = 0;
    exec('cmd /c "' . $ROOT . '\\database\\reset_empty.bat"', $out, $code);
    check('reset_empty.bat exit 0', $code === 0, implode(' ', $out));
}

function resetDemo()
{
    global $ROOT;
    $out = [];
    $code = 0;
    exec('cmd /c "' . $ROOT . '\\database\\reset_demo.bat"', $out, $code);
    check('reset_demo.bat exit 0', $code === 0, implode(' ', $out));
}

function loginAs($jarName, $username, $password, $role)
{
    $j = resetJar($jarName);
    $res = call('POST', '/auth/login.php', [
        'accountType' => $role,
        'username' => $username,
        'password' => $password,
    ], $j);
    return ['jar' => $j, 'res' => $res];
}

function makeLuhn($prefix, $length)
{
    $digits = $prefix;
    while (strlen($digits) < $length - 1) {
        $digits .= (string) random_int(0, 9);
    }
    $sum = 0;
    $double = true;
    for ($i = strlen($digits) - 1; $i >= 0; $i--) {
        $d = (int) $digits[$i];
        if ($double) {
            $d *= 2;
            if ($d > 9) {
                $d -= 9;
            }
        }
        $sum += $d;
        $double = !$double;
    }
    $check = (10 - ($sum % 10)) % 10;
    return $digits . $check;
}

function monthOffset($delta)
{
    $ts = mktime(0, 0, 0, (int) date('n') + $delta, 1, (int) date('Y'));
    return sprintf('%02d/%02d', (int) date('n', $ts), (int) date('Y', $ts) % 100);
}

function cleanupUploads()
{
    global $ROOT, $UPLOADED_TO_CLEAN;
    foreach ($UPLOADED_TO_CLEAN as $rel) {
        $full = $ROOT . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $rel);
        if (is_file($full)) {
            @unlink($full);
        }
    }
    $UPLOADED_TO_CLEAN = [];
}

function trackUpload($rel)
{
    global $UPLOADED_TO_CLEAN;
    if (is_string($rel) && $rel !== '') {
        $UPLOADED_TO_CLEAN[] = $rel;
    }
}

resetDemo();
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$clientJar = loginAs('client_main', 'client_01', $PASS, 'Client')['jar'];
$client2Jar = loginAs('client_two', 'client_02', $PASS, 'Client')['jar'];

$ALL_ENDPOINTS = [
    ['path' => '/auth/register.php', 'method' => 'POST', 'access' => 'public'],
    ['path' => '/auth/login.php', 'method' => 'POST', 'access' => 'public'],
    ['path' => '/auth/logout.php', 'method' => 'POST', 'access' => 'public'],
    ['path' => '/auth/me.php', 'method' => 'GET', 'access' => 'login'],
    ['path' => '/auth/request-status.php', 'method' => 'POST', 'access' => 'public'],
    ['path' => '/auth/reapply.php', 'method' => 'POST', 'access' => 'public'],
    ['path' => '/profile/view.php', 'method' => 'GET', 'access' => 'login'],
    ['path' => '/profile/update.php', 'method' => 'POST', 'access' => 'login'],
    ['path' => '/admin-requests/list.php', 'method' => 'GET', 'access' => 'admin'],
    ['path' => '/admin-requests/decide.php', 'method' => 'POST', 'access' => 'admin'],
    ['path' => '/books/search.php', 'method' => 'GET', 'access' => 'login'],
    ['path' => '/books/detail.php', 'method' => 'GET', 'access' => 'login'],
    ['path' => '/books/create.php', 'method' => 'POST', 'access' => 'admin'],
    ['path' => '/books/update.php', 'method' => 'POST', 'access' => 'admin'],
    ['path' => '/publishers/list.php', 'method' => 'GET', 'access' => 'admin'],
    ['path' => '/publishers/save.php', 'method' => 'POST', 'access' => 'admin'],
    ['path' => '/publisher-orders/list.php', 'method' => 'GET', 'access' => 'admin'],
    ['path' => '/publisher-orders/confirm.php', 'method' => 'POST', 'access' => 'admin'],
    ['path' => '/cart/view.php', 'method' => 'GET', 'access' => 'client'],
    ['path' => '/cart/add.php', 'method' => 'POST', 'access' => 'client'],
    ['path' => '/cart/update.php', 'method' => 'POST', 'access' => 'client'],
    ['path' => '/cart/remove.php', 'method' => 'POST', 'access' => 'client'],
    ['path' => '/orders/checkout.php', 'method' => 'POST', 'access' => 'client'],
    ['path' => '/orders/my-orders.php', 'method' => 'GET', 'access' => 'client'],
];

startGroup('G1 Infrastructure');
$r = call('GET', '/ping.php');
check('ping 200', $r['status'] === 200 && ($r['json']['data']['status'] ?? '') === 'alive');
$r = call('GET', '/does-not-exist.php', null, null, false, null, [], null, false);
check('unknown endpoint 404', $r['status'] === 404);
foreach ($ALL_ENDPOINTS as $ep) {
    foreach (['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as $m) {
        if ($m === $ep['method']) {
            continue;
        }
        $r = call($m, $ep['path'], null, $adminJar);
        check($m . ' ' . $ep['path'] . ' is 405', $r['status'] === 405, 'got ' . $r['status']);
    }
}
$r = call('POST', '/auth/login.php', null, null, false, '{bad json', ['Content-Type: application/json']);
check('invalid json 400', $r['status'] === 400);
foreach (['123', '"abc"', 'null', 'true'] as $scalar) {
    $r = call('POST', '/auth/login.php', null, null, false, $scalar, ['Content-Type: application/json']);
    check('scalar json ' . $scalar . ' 400', $r['status'] === 400, 'got ' . $r['status']);
}
foreach (['/auth/register.php', '/auth/login.php', '/auth/request-status.php', '/auth/reapply.php', '/profile/update.php', '/admin-requests/decide.php', '/books/create.php', '/books/update.php', '/publishers/save.php', '/publisher-orders/confirm.php', '/cart/add.php', '/cart/update.php', '/cart/remove.php', '/orders/checkout.php'] as $ep) {
    $j = ($ep === '/cart/add.php' || $ep === '/cart/update.php' || $ep === '/cart/remove.php' || $ep === '/orders/checkout.php') ? $clientJar : $adminJar;
    $r = call('POST', $ep, null, $j, false, '');
    check('empty body ' . $ep . ' 400', $r['status'] === 400, 'got ' . $r['status']);
}
$junk = str_repeat('x', 1024 * 1024);
$r = call('POST', '/auth/login.php', null, null, false, $junk, ['Content-Type: application/json']);
check('1MB junk 400 or 413', $r['status'] === 400 || $r['status'] === 413, 'got ' . $r['status']);
$r = call('POST', '/auth/login.php', null, null, false, '{"accountType":"Client","username":"client_01","password":"' . $PASS . '"}', []);
check('missing content-type json still parsed', $r['status'] === 200);

startGroup('G2 Authorization matrix');
$garbageJar = resetJar('garbage');
file_put_contents($garbageJar, "localhost\tFALSE\t/\tFALSE\t0\tPHPSESSID\tgarbage999invalid\n");
$deadJar = loginAs('dead', 'client_03', $PASS, 'Client')['jar'];
call('POST', '/auth/logout.php', [], $deadJar);
foreach ($ALL_ENDPOINTS as $ep) {
    $m = $ep['method'];
    $p = $ep['path'];
    $access = $ep['access'];
    $payload = $m === 'POST' ? [] : null;
    if ($access === 'public') {
        $r = call($m, $p, $payload);
        check('anon public ' . $p . ' not 401/403', $r['status'] !== 401 && $r['status'] !== 403, 'got ' . $r['status']);
        continue;
    }
    $rAnon = call($m, $p, $payload);
    check('anon ' . $p . ' 401', $rAnon['status'] === 401, 'got ' . $rAnon['status']);
    $rGarb = call($m, $p, $payload, $garbageJar);
    check('garbage cookie ' . $p . ' 401', $rGarb['status'] === 401, 'got ' . $rGarb['status']);
    $rDead = call($m, $p, $payload, $deadJar);
    check('logged-out cookie ' . $p . ' 401', $rDead['status'] === 401, 'got ' . $rDead['status']);
    $rCli = call($m, $p, $payload, $clientJar);
    $rAdm = call($m, $p, $payload, $adminJar);
    if ($access === 'login') {
        check('client login ' . $p . ' allowed', $rCli['status'] !== 401 && $rCli['status'] !== 403, 'got ' . $rCli['status']);
        check('admin login ' . $p . ' allowed', $rAdm['status'] !== 401 && $rAdm['status'] !== 403, 'got ' . $rAdm['status']);
    } elseif ($access === 'admin') {
        check('client admin-only ' . $p . ' 403', $rCli['status'] === 403, 'got ' . $rCli['status']);
        check('admin admin-only ' . $p . ' allowed', $rAdm['status'] !== 401 && $rAdm['status'] !== 403, 'got ' . $rAdm['status']);
    } elseif ($access === 'client') {
        check('admin client-only ' . $p . ' 403', $rAdm['status'] === 403, 'got ' . $rAdm['status']);
        check('client client-only ' . $p . ' allowed', $rCli['status'] !== 401 && $rCli['status'] !== 403, 'got ' . $rCli['status']);
    }
}

startGroup('G3 Sessions and cookies');
$fixJar = resetJar('fixation');
call('GET', '/ping.php', null, $fixJar);
$sidBefore = cookieValue($fixJar);
$loginRes = call('POST', '/auth/login.php', ['accountType' => 'Client', 'username' => 'client_01', 'password' => $PASS], $fixJar);
$sidAfter = cookieValue($fixJar);
$setCookieLine = '';
foreach ($loginRes['headers'] as $h) {
    if (stripos($h, 'Set-Cookie:') === 0) {
        $setCookieLine .= $h . ' ';
    }
}
check('cookie has HttpOnly', stripos($setCookieLine, 'HttpOnly') !== false, $setCookieLine);
check('cookie has SameSite=Lax', stripos($setCookieLine, 'SameSite=Lax') !== false, $setCookieLine);
check('session id regenerated', $sidAfter !== '' && $sidBefore !== $sidAfter, 'before=' . $sidBefore . ' after=' . $sidAfter);
$meBefore = call('GET', '/auth/me.php', null, $fixJar);
check('me 200 before logout', $meBefore['status'] === 200);
$savedCookie = 'PHPSESSID=' . $sidAfter;
call('POST', '/auth/logout.php', [], $fixJar);
$meAfter = call('GET', '/auth/me.php', null, $fixJar);
check('me 401 after logout', $meAfter['status'] === 401);
$deadReplay = call('GET', '/auth/me.php', null, null, false, null, ['Cookie: ' . $savedCookie]);
check('old cookie dead after logout', $deadReplay['status'] === 401);
$p1 = call('GET', '/profile/view.php', null, $clientJar);
$p2 = call('GET', '/profile/view.php', null, $client2Jar);
check('two users isolated', ($p1['json']['data']['username'] ?? '') === 'client_01' && ($p2['json']['data']['username'] ?? '') === 'client_02');
$s1 = loginAs('dup1', 'client_01', $PASS, 'Client')['jar'];
$s2 = loginAs('dup2', 'client_01', $PASS, 'Client')['jar'];
check('dual login jar1 ok', call('GET', '/auth/me.php', null, $s1)['status'] === 200);
check('dual login jar2 ok', call('GET', '/auth/me.php', null, $s2)['status'] === 200);

startGroup('G4 Registration');
resetDemo();
$newJar = resetJar('new_reg');
$r = call('POST', '/auth/register.php', [
    'accountType' => 'Client',
    'username' => 'fresh_client',
    'password' => $PASS,
    'firstName' => 'Fresh',
    'lastName' => 'Reader',
    'email' => 'fresh.reader@alexbook.local',
    'phone' => '01098765432',
    'shippingAddress' => '15 Corniche Rd, Alexandria',
], $newJar);
check('valid client register 200', $r['status'] === 200 && ($r['json']['data']['user']['role'] ?? '') === 'Client');
check('register opens session', call('GET', '/auth/me.php', null, $newJar)['status'] === 200);
$baseReg = [
    'accountType' => 'Client',
    'username' => 'valuser',
    'password' => 'StrongPass@1',
    'firstName' => 'Sara',
    'lastName' => 'Nabil',
    'email' => 'sara.nabil@alexbook.local',
    'phone' => '01011112222',
    'shippingAddress' => '22 Stanley Rd, Alexandria',
];
$badFields = [
    'username' => ['', '   ', 'ab', str_repeat('a', 21), '1abc', 'a b', 'a@b', 'üser', '😀ab', '<b>a</b>', "a'b", "' OR 1=1 --", ['ab'], 12345, null, '__MISSING__'],
    'password' => ['', '       ', 'short1', str_repeat('P', 65), 'has space1', 'pässword1', '😀password', "pass\tword", ['Password1'], 12345678, null, '__MISSING__'],
    'email' => ['', '   ', 'no-at.com', 'a@b', 'a..b@x.com', '.a@x.com', 'a@b-.com', str_repeat('a', 115) . '@x.com', 'ü@x.com', 'a😀@x.com', '<b>@x.com', "a'@x.com", "' OR 1=1 --", ['a@x.com'], 123, null, '__MISSING__'],
    'firstName' => ['', '   ', '123', 'John1', str_repeat('A', 51), 'Ümit', '😀', '<b>A</b>', 'A"B', "' OR 1=1 --", ['John'], 123, null, '__MISSING__'],
    'lastName' => ['', '   ', '123', 'Doe2', str_repeat('B', 51), 'Ümit', '😀', '<b>B</b>', 'A"B', "' OR 1=1 --", ['Doe'], 123, null, '__MISSING__'],
    'phone' => ['', '   ', '123456789', '1234567890123456', '010-123-4567', '010abc4567', '٠١٢٣٤٥٦٧٨٩', '😀1234567890', '<b>1</b>', "' OR 1=1 --", ['0101234567'], 1012345678, null, '__MISSING__'],
    'shippingAddress' => ['', '   ', '12 S', str_repeat('A', 201), 'Ümit St', '😀 Street', '<b>12 St</b>', '12 <tag> St', '12 St = 1', "' OR 1=1 --", ['12 St'], 12345, null, '__MISSING__'],
];
foreach ($badFields as $field => $vals) {
    foreach ($vals as $idx => $val) {
        $payload = $baseReg;
        $payload['username'] = 'bf' . substr($field, 0, 2) . $idx;
        $payload['email'] = 'bf.' . $field . '.' . $idx . '@alexbook.local';
        if ($val === '__MISSING__') {
            unset($payload[$field]);
        } else {
            $payload[$field] = $val;
        }
        $r = call('POST', '/auth/register.php', $payload);
        check('bad ' . $field . ' #' . $idx . ' is 400', $r['status'] === 400, 'got ' . $r['status'] . ' msg=' . ($r['json']['message'] ?? ''));
    }
}
$maxReg = [
    'accountType' => 'Client',
    'username' => str_repeat('u', 20),
    'password' => str_repeat('P', 64),
    'firstName' => str_repeat('F', 50),
    'lastName' => str_repeat('L', 50),
    'email' => str_repeat('e', 60) . '@' . str_repeat('d', 50) . '.co',
    'phone' => '123456789012345',
    'shippingAddress' => str_repeat('A', 200),
];
$rMax = call('POST', '/auth/register.php', $maxReg, resetJar('max_reg'));
check('exact max boundaries register 200', $rMax['status'] === 200, $rMax['raw']);
$admNoAddr = call('POST', '/auth/register.php', [
    'accountType' => 'Admin',
    'username' => 'adm_noaddr',
    'password' => 'StrongPass@1',
    'firstName' => 'No',
    'lastName' => 'Addr',
    'email' => 'adm.noaddr@alexbook.local',
    'phone' => '01234567890',
]);
check('admin register without address valid (Pending)', $admNoAddr['status'] === 200 && ($admNoAddr['json']['data']['status'] ?? '') === 'Pending');
check('dup username exact 409', call('POST', '/auth/register.php', array_merge($baseReg, ['username' => 'client_01', 'email' => 'u1@alexbook.local']))['status'] === 409);
check('dup username case 409', call('POST', '/auth/register.php', array_merge($baseReg, ['username' => 'CLIENT_01', 'email' => 'u2@alexbook.local']))['status'] === 409);
check('dup username trailing space 409', call('POST', '/auth/register.php', array_merge($baseReg, ['username' => 'client_01 ', 'email' => 'u3@alexbook.local']))['status'] === 409);
check('dup email exact 409', call('POST', '/auth/register.php', array_merge($baseReg, ['username' => 'u4unique', 'email' => 'client1@alexbook.local']))['status'] === 409);
check('dup email case 409', call('POST', '/auth/register.php', array_merge($baseReg, ['username' => 'u5unique', 'email' => 'CLIENT1@ALEXBOOK.LOCAL']))['status'] === 409);
check('username equals pending admin request 409', call('POST', '/auth/register.php', array_merge($baseReg, ['username' => 'pending_adm', 'email' => 'u6@alexbook.local']))['status'] === 409);

startGroup('G5 Login');
resetDemo();
$seededUsers = [
    ['admin_one', 'Admin'],
    ['admin_two', 'Admin'],
    ['client_01', 'Client'],
    ['client_02', 'Client'],
    ['client_03', 'Client'],
    ['client_04', 'Client'],
    ['client_05', 'Client'],
    ['client_06', 'Client'],
    ['client_07', 'Client'],
    ['client_08', 'Client'],
];
foreach ($seededUsers as $u) {
    $res = loginAs('seed_' . $u[0], $u[0], $PASS, $u[1])['res'];
    check('login ' . $u[0] . ' 200 role match', $res['status'] === 200 && ($res['json']['data']['role'] ?? '') === $u[1]);
}
$expectedMsg = 'Invalid username, password or account type';
$badLogins = [
    ['client_01', 'WrongPass@1', 'Client'],
    ['client_01', $PASS, 'Admin'],
    ['admin_one', $PASS, 'Client'],
    ['no_such_user', $PASS, 'Client'],
    ['', '', 'Client'],
    ['client_01', str_repeat('a', 10000), 'Client'],
    ["' OR 1=1 --", $PASS, 'Client'],
    ['pending_adm', $PASS, 'Admin'],
    ['rejected_adm', $PASS, 'Admin'],
];
foreach ($badLogins as $idx => $bl) {
    $r = call('POST', '/auth/login.php', ['username' => $bl[0], 'password' => $bl[1], 'accountType' => $bl[2]], resetJar('bl_' . $idx));
    check('bad login #' . $idx . ' is 403 exact msg', $r['status'] === 403 && ($r['json']['message'] ?? '') === $expectedMsg, 'status=' . $r['status'] . ' msg=' . ($r['json']['message'] ?? ''));
}

startGroup('G6 Admin approval workflow');
resetEmpty();
$adm1Jar = resetJar('wf_adm1');
$r = call('POST', '/auth/register.php', [
    'accountType' => 'Admin', 'username' => 'first_admin', 'password' => $PASS,
    'firstName' => 'First', 'lastName' => 'Admin', 'email' => 'first@alexbook.local', 'phone' => '01000000101',
], $adm1Jar);
check('first admin direct 200', $r['status'] === 200 && ($r['json']['data']['user']['role'] ?? '') === 'Admin');
check('first_admin_created is 1', sql("SELECT SettingValue FROM System_Settings WHERE SettingKey='first_admin_created'") === '1');
$adm2Jar = resetJar('wf_adm2');
$r = call('POST', '/auth/register.php', [
    'accountType' => 'Admin', 'username' => 'second_admin', 'password' => $PASS,
    'firstName' => 'Second', 'lastName' => 'Admin', 'email' => 'second@alexbook.local', 'phone' => '01000000102',
], $adm2Jar);
check('second admin pending no session', $r['status'] === 200 && ($r['json']['data']['status'] ?? '') === 'Pending' && call('GET', '/auth/me.php', null, $adm2Jar)['status'] === 401);
check('second admin cannot login yet', call('POST', '/auth/login.php', ['accountType' => 'Admin', 'username' => 'second_admin', 'password' => $PASS])['status'] === 403);
$rs = call('POST', '/auth/request-status.php', ['username' => 'second_admin', 'password' => $PASS]);
check('request-status Pending', $rs['status'] === 200 && ($rs['json']['data']['status'] ?? '') === 'Pending');
check('request-status wrong pw 403', call('POST', '/auth/request-status.php', ['username' => 'second_admin', 'password' => 'WrongPass1'])['status'] === 403);
$list = call('GET', '/admin-requests/list.php', null, $adm1Jar);
check('first admin lists pending', $list['status'] === 200 && count($list['json']['data'] ?? []) === 1);
$req2Id = (int) ($list['json']['data'][0]['requestId'] ?? 0);
check('approve second admin 200', call('POST', '/admin-requests/decide.php', ['requestId' => $req2Id, 'decision' => 'Approved', 'decisionNote' => 'Welcome'], $adm1Jar)['status'] === 200);
check('second admin now signs in', call('POST', '/auth/login.php', ['accountType' => 'Admin', 'username' => 'second_admin', 'password' => $PASS], $adm2Jar)['status'] === 200);
call('POST', '/auth/register.php', ['accountType' => 'Admin', 'username' => 'third_admin', 'password' => $PASS, 'firstName' => 'Third', 'lastName' => 'Admin', 'email' => 'third@alexbook.local', 'phone' => '01000000103']);
call('POST', '/auth/register.php', ['accountType' => 'Admin', 'username' => 'fourth_admin', 'password' => $PASS, 'firstName' => 'Fourth', 'lastName' => 'Admin', 'email' => 'fourth@alexbook.local', 'phone' => '01000000104']);
$list = call('GET', '/admin-requests/list.php', null, $adm2Jar);
check('second admin sees 2 pending', count($list['json']['data'] ?? []) === 2);
$req3Id = (int) $list['json']['data'][0]['requestId'];
$req4Id = (int) $list['json']['data'][1]['requestId'];
check('second admin approves third', call('POST', '/admin-requests/decide.php', ['requestId' => $req3Id, 'decision' => 'Approved', 'decisionNote' => ''], $adm2Jar)['status'] === 200);
check('reject fourth with note', call('POST', '/admin-requests/decide.php', ['requestId' => $req4Id, 'decision' => 'Rejected', 'decisionNote' => 'Need ID proof'], $adm1Jar)['status'] === 200);
$rs4 = call('POST', '/auth/request-status.php', ['username' => 'fourth_admin', 'password' => $PASS]);
check('fourth shows Rejected + note', ($rs4['json']['data']['status'] ?? '') === 'Rejected' && ($rs4['json']['data']['decisionNote'] ?? '') === 'Need ID proof');
check('reapply fourth returns Pending', call('POST', '/auth/reapply.php', ['username' => 'fourth_admin', 'password' => $PASS])['status'] === 200);
check('reapply while Pending 409', call('POST', '/auth/reapply.php', ['username' => 'fourth_admin', 'password' => $PASS])['status'] === 409);
check('approve already decided 409', call('POST', '/admin-requests/decide.php', ['requestId' => $req3Id, 'decision' => 'Approved'], $adm1Jar)['status'] === 409);
check('decide unknown requestId 404', call('POST', '/admin-requests/decide.php', ['requestId' => 99999, 'decision' => 'Approved'], $adm1Jar)['status'] === 404);
check('decide invalid decision 400', call('POST', '/admin-requests/decide.php', ['requestId' => $req4Id, 'decision' => 'Maybe'], $adm1Jar)['status'] === 400);
$wfCliJar = resetJar('wf_cli');
call('POST', '/auth/register.php', ['accountType' => 'Client', 'username' => 'wf_client', 'password' => $PASS, 'firstName' => 'Wf', 'lastName' => 'Cli', 'email' => 'wfcli@alexbook.local', 'phone' => '01000000109', 'shippingAddress' => '10 Wf Street, Alex'], $wfCliJar);
check('client decide 403', call('POST', '/admin-requests/decide.php', ['requestId' => $req4Id, 'decision' => 'Approved'], $wfCliJar)['status'] === 403);
check('anon decide 401', call('POST', '/admin-requests/decide.php', ['requestId' => $req4Id, 'decision' => 'Approved'])['status'] === 401);
call('POST', '/admin-requests/decide.php', ['requestId' => $req4Id, 'decision' => 'Rejected', 'decisionNote' => 'Reject again'], $adm1Jar);
sql("INSERT INTO Users (Username, PasswordHash, FirstName, LastName, Email, Phone, Role) VALUES ('conflict_u', 'x', 'C', 'U', 'fourth@alexbook.local', '01000000199', 'Client')");
check('reapply with taken email 409', call('POST', '/auth/reapply.php', ['username' => 'fourth_admin', 'password' => $PASS])['status'] === 409);

for ($round = 1; $round <= 5; $round++) {
    resetEmpty();
    $reqs = [];
    for ($i = 1; $i <= 6; $i++) {
        $reqs[] = [
            'path' => '/auth/register.php',
            'body' => [
                'accountType' => 'Admin', 'username' => 'race_adm_' . $i, 'password' => $PASS,
                'firstName' => 'Race', 'lastName' => 'Adm', 'email' => 'race' . $i . '@alexbook.local', 'phone' => '0100000020' . $i,
            ],
        ];
    }
    $results = callParallel($reqs);
    $directCount = 0;
    $pendingCount = 0;
    foreach ($results as $res) {
        if ($res['status'] === 200 && isset($res['json']['data']['user'])) {
            $directCount++;
        } elseif ($res['status'] === 200 && ($res['json']['data']['status'] ?? '') === 'Pending') {
            $pendingCount++;
        }
    }
    check('first-admin race r' . $round . ' exactly 1 direct', $directCount === 1 && $pendingCount === 5, 'direct=' . $directCount . ' pending=' . $pendingCount);
    check('first-admin race r' . $round . ' setting is 1', sql("SELECT SettingValue FROM System_Settings WHERE SettingKey='first_admin_created'") === '1');
}

resetDemo();
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$pendingId = (int) sql("SELECT RequestID FROM Admin_Registration_Requests WHERE Username = 'pending_adm'");
$approveReqs = [];
for ($i = 0; $i < 5; $i++) {
    $approveReqs[] = [
        'path' => '/admin-requests/decide.php',
        'jar' => $adminJar,
        'body' => ['requestId' => $pendingId, 'decision' => 'Approved', 'decisionNote' => 'Race'],
    ];
}
$apRes = callParallel($approveReqs);
$ap200 = 0;
$ap409 = 0;
foreach ($apRes as $res) {
    if ($res['status'] === 200) {
        $ap200++;
    } elseif ($res['status'] === 409) {
        $ap409++;
    }
}
check('5 parallel approvals: 1x200 4x409', $ap200 === 1 && $ap409 === 4, '200=' . $ap200 . ' 409=' . $ap409);
check('pending_adm inserted once', sql("SELECT COUNT(*) FROM Users WHERE Username = 'pending_adm'") === '1');

startGroup('G7 Profile');
resetDemo();
$clientJar = loginAs('client_main', 'client_01', $PASS, 'Client')['jar'];
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$pv = call('GET', '/profile/view.php', null, $clientJar);
check('profile view right user', $pv['status'] === 200 && ($pv['json']['data']['username'] ?? '') === 'client_01');
$baseProf = [
    'firstName' => 'Omar', 'lastName' => 'Ali', 'email' => 'client1@alexbook.local',
    'phone' => '01100000001', 'shippingAddress' => '12 Stanley St, Alexandria',
];
check('zero-change profile update 200', call('POST', '/profile/update.php', $baseProf, $clientJar)['status'] === 200);
check('update firstName alone', call('POST', '/profile/update.php', array_merge($baseProf, ['firstName' => 'Omar Jr']), $clientJar)['status'] === 200);
check('update email self 200', call('POST', '/profile/update.php', $baseProf, $clientJar)['status'] === 200);
check('update email taken by user 409', call('POST', '/profile/update.php', array_merge($baseProf, ['email' => 'client2@alexbook.local']), $clientJar)['status'] === 409);
check('update email taken by pending req 409', call('POST', '/profile/update.php', array_merge($baseProf, ['email' => 'pending.adm@alexbook.local']), $clientJar)['status'] === 409);
$allUpd = ['firstName' => 'Omar New', 'lastName' => 'Ali New', 'email' => 'omar.new@alexbook.local', 'phone' => '01199998888', 'shippingAddress' => '99 New Ave, Alexandria', 'password' => 'NewPass@456', 'userId' => 2, 'role' => 'Admin'];
$ur = call('POST', '/profile/update.php', $allUpd, $clientJar);
check('update all + ignore userId/role', $ur['status'] === 200 && ($ur['json']['data']['role'] ?? '') === 'Client' && (int) ($ur['json']['data']['userId'] ?? 0) === 3);
check('role unchanged in db', sql("SELECT Role FROM Users WHERE UserID = 3") === 'Client');
check('old password rejected 403', call('POST', '/auth/login.php', ['accountType' => 'Client', 'username' => 'client_01', 'password' => $PASS])['status'] === 403);
check('new password works 200', call('POST', '/auth/login.php', ['accountType' => 'Client', 'username' => 'client_01', 'password' => 'NewPass@456'])['status'] === 200);
$imgFiles = [
    ['name' => 'p.jpg', 'mime' => 'image/jpeg', 'bytes' => $JPG_BYTES, 'ext' => '.jpg'],
    ['name' => 'p.png', 'mime' => 'image/png', 'bytes' => $PNG_BYTES, 'ext' => '.png'],
    ['name' => 'p.webp', 'mime' => 'image/webp', 'bytes' => $WEBP_BYTES, 'ext' => '.webp'],
    ['name' => 'fake_ext.jpg', 'mime' => 'image/jpeg', 'bytes' => $PNG_BYTES, 'ext' => '.png'],
];
$prevRel = '';
foreach ($imgFiles as $im) {
    $fp = tempFile($im['name'], $im['bytes']);
    $form = array_merge($baseProf, ['email' => 'omar.new@alexbook.local', 'profileImage' => new CURLFile($fp, $im['mime'], $im['name'])]);
    $ru = call('POST', '/profile/update.php', $form, $clientJar, true);
    $rel = $ru['json']['data']['profileImage'] ?? '';
    trackUpload($rel);
    check('upload ' . $im['name'] . ' 200 ext ' . $im['ext'], $ru['status'] === 200 && strpos($rel, 'users/') === 0 && substr($rel, -strlen($im['ext'])) === $im['ext'], $ru['raw']);
    check('upload exists on disk ' . $im['name'], is_file($ROOT . '/uploads/' . $rel));
    if ($prevRel !== '') {
        clearstatcache();
        check('old profile image deleted ' . $prevRel, !is_file($ROOT . '/uploads/' . $prevRel));
    }
    $prevRel = $rel;
}
$badImgs = [
    ['bad.jpg', 'image/jpeg', 'not an image'],
    ['bad.png', 'image/png', '<?php echo 1; ?>'],
    ['bad.gif', 'image/gif', $GIF_BYTES],
    ['big.png', 'image/png', $PNG_BYTES . str_repeat('0', 2 * 1024 * 1024 + 100)],
];
foreach ($badImgs as $bi) {
    $fp = tempFile($bi[0], $bi[2]);
    $form = array_merge($baseProf, ['email' => 'omar.new@alexbook.local', 'profileImage' => new CURLFile($fp, $bi[1], $bi[0])]);
    $rb = call('POST', '/profile/update.php', $form, $clientJar, true);
    check('bad upload ' . $bi[0] . ' 400', $rb['status'] === 400, 'got ' . $rb['status']);
}
check('admin profile update 200', call('POST', '/profile/update.php', ['firstName' => 'Nadia', 'lastName' => 'Mansour', 'email' => 'admin1@alexbook.local', 'phone' => '01000000001'], $adminJar)['status'] === 200);

startGroup('G8 Catalog search');
resetDemo();
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$clientJar = loginAs('client_main', 'client_01', $PASS, 'Client')['jar'];
$all = call('GET', '/books/search.php', null, $clientJar);
check('search all 25 books', $all['status'] === 200 && count($all['json']['data'] ?? []) === 25);
$prevKey = '';
$sortedOk = true;
$priceNumOk = true;
$coverOk = true;
foreach ($all['json']['data'] as $b) {
    $key = strtolower($b['title']) . '|' . $b['isbn'];
    if ($prevKey !== '' && strcmp($prevKey, $key) > 0) {
        $sortedOk = false;
    }
    $prevKey = $key;
    if (!is_int($b['price']) && !is_float($b['price'])) {
        $priceNumOk = false;
    }
    if ($b['coverUrl'] !== null) {
        $cu = callRaw($HOST . $b['coverUrl']);
        if ($cu['status'] !== 200) {
            $coverOk = false;
        }
    }
}
check('search sorted by title then isbn', $sortedOk);
check('prices are numbers', $priceNumOk);
check('coverUrls null or 200', $coverOk);
check('isbn exact 13', count(call('GET', '/books/search.php?isbn=9780134685991', null, $clientJar)['json']['data'] ?? []) === 1);
check('isbn prefix', count(call('GET', '/books/search.php?isbn=978013', null, $clientJar)['json']['data'] ?? []) === 3);
check('title partial', count(call('GET', '/books/search.php?title=Alexandria', null, $clientJar)['json']['data'] ?? []) === 3);
check('title % literal returns 0', count(call('GET', '/books/search.php?title=%25', null, $clientJar)['json']['data'] ?? []) === 0);
check('title _ literal returns 0', count(call('GET', '/books/search.php?title=_', null, $clientJar)['json']['data'] ?? []) === 0);
check('author filter Tarek', count(call('GET', '/books/search.php?author=Tarek', null, $clientJar)['json']['data'] ?? []) === 3);
check('author filter Tarek El-Masry', count(call('GET', '/books/search.php?author=Tarek%20El-Masry', null, $clientJar)['json']['data'] ?? []) === 2);
check('publisher filter', count(call('GET', '/books/search.php?publisher=Red%20Sea', null, $clientJar)['json']['data'] ?? []) === 5);
foreach (['Science', 'Art', 'Religion', 'History', 'Geography'] as $cat) {
    $rc = call('GET', '/books/search.php?category=' . $cat, null, $clientJar);
    check('category ' . $cat . ' has 5', $rc['status'] === 200 && count($rc['json']['data'] ?? []) === 5);
    $ra = call('GET', '/books/search.php?category=' . $cat, null, $adminJar);
    check('admin category ' . $cat . ' 200', $ra['status'] === 200);
}
check('combined filters', count(call('GET', '/books/search.php?category=Science&publisher=Alexandria%20Press', null, $clientJar)['json']['data'] ?? []) === 2);
check('invalid category 400', call('GET', '/books/search.php?category=Fiction', null, $clientJar)['status'] === 400);
check('sqli category 400', call('GET', '/books/search.php?category=' . urlencode("Science' OR 1=1--"), null, $clientJar)['status'] === 400);
check('long title filter 400', call('GET', '/books/search.php?title=' . str_repeat('a', 101), null, $clientJar)['status'] === 400);
$multi = call('GET', '/books/search.php?isbn=9780134685991', null, $clientJar)['json']['data'] ?? [];
check('multi-author book appears once with 3 authors', count($multi) === 1 && count($multi[0]['authors'] ?? []) === 3);
check('detail existing 200', call('GET', '/books/detail.php?isbn=9780134685991', null, $clientJar)['status'] === 200);
check('detail missing 404', call('GET', '/books/detail.php?isbn=9999999999999', null, $clientJar)['status'] === 404);
check('detail bad isbn 400', call('GET', '/books/detail.php?isbn=123', null, $clientJar)['status'] === 400);

startGroup('G9 Book management');
$newIsbn1 = '9789999000001';
$newIsbn2 = '9789999000002';
$newIsbn3 = '9789999000003';
$bBase = [
    'isbn' => $newIsbn1, 'title' => 'New Single Author', 'publisherId' => 1,
    'publicationYear' => 2024, 'price' => '55.25', 'category' => 'Science',
    'stockQuantity' => 10, 'threshold' => 5, 'authors' => ['Alice Writer'],
];
$r = call('POST', '/books/create.php', $bBase, $adminJar);
check('create 1 author 200', $r['status'] === 200 && count($r['json']['data']['authors'] ?? []) === 1);
$r = call('POST', '/books/create.php', array_merge($bBase, ['isbn' => $newIsbn2, 'title' => 'Three Authors', 'authors' => ['Bob One', 'Carol Two', 'Dave Three']]), $adminJar);
check('create 3 authors 200', $r['status'] === 200 && count($r['json']['data']['authors'] ?? []) === 3);
$coverPath = tempFile('book_cover1.png', $PNG_BYTES);
$fdBook = [
    'isbn' => $newIsbn3, 'title' => 'With Cover Book', 'publisherId' => '1', 'publicationYear' => '1450',
    'price' => '10.00', 'category' => 'Art', 'stockQuantity' => '0', 'threshold' => '2',
    'authors[0]' => 'Eve   Smith', 'authors[1]' => 'eve smith', 'cover' => new CURLFile($coverPath, 'image/png', 'book_cover1.png'),
];
$rCov = call('POST', '/books/create.php', $fdBook, $adminJar, true);
$covUrl1 = $rCov['json']['data']['coverUrl'] ?? '';
$covRel1 = sql("SELECT CoverImage FROM Books WHERE ISBN = '$newIsbn3'");
trackUpload($covRel1);
check('create dup authors deduped + year 1450 + stock 0 + cover', $rCov['status'] === 200 && count($rCov['json']['data']['authors'] ?? []) === 1 && $covUrl1 !== '' && is_file($ROOT . '/uploads/' . $covRel1), $rCov['raw']);
check('cover url serves 200', callRaw($HOST . $covUrl1)['status'] === 200);
check('create 0 authors 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '9789999000010', 'authors' => []]), $adminJar)['status'] === 400);
check('create 12 digit isbn 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '978999900001']), $adminJar)['status'] === 400);
check('create 14 digit isbn 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '97899990000123']), $adminJar)['status'] === 400);
check('create dup isbn 409', call('POST', '/books/create.php', $bBase, $adminJar)['status'] === 409);
check('create missing publisher 404', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '9789999000011', 'publisherId' => 99999]), $adminJar)['status'] === 404);
foreach (['0', '-1', 'abc', '12.345'] as $bp) {
    check('bad price ' . $bp . ' 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '9789999000012', 'price' => $bp]), $adminJar)['status'] === 400);
}
check('year 1449 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '9789999000013', 'publicationYear' => 1449]), $adminJar)['status'] === 400);
check('stock -1 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '9789999000014', 'stockQuantity' => -1]), $adminJar)['status'] === 400);
check('threshold -1 400', call('POST', '/books/create.php', array_merge($bBase, ['isbn' => '9789999000015', 'threshold' => -1]), $adminJar)['status'] === 400);
check('client create book 403', call('POST', '/books/create.php', $bBase, $clientJar)['status'] === 403);
check('anon create book 401', call('POST', '/books/create.php', $bBase)['status'] === 401);
$rKeep = call('POST', '/books/update.php', [
    'isbn' => $newIsbn3, 'title' => 'With Cover Updated', 'publisherId' => 1, 'publicationYear' => 1450,
    'price' => '15.00', 'category' => 'Art', 'stockQuantity' => 10, 'threshold' => 5, 'authors' => ['Eve Updated'],
], $adminJar);
check('update keeps cover when omitted', $rKeep['status'] === 200 && sql("SELECT CoverImage FROM Books WHERE ISBN = '$newIsbn3'") === $covRel1);
$coverPath2 = tempFile('book_cover2.jpg', $JPG_BYTES);
$rRep = call('POST', '/books/update.php', [
    'isbn' => $newIsbn3, 'title' => 'With Cover Replaced', 'publisherId' => '1', 'publicationYear' => '1450',
    'price' => '15.00', 'category' => 'Art', 'stockQuantity' => '10', 'threshold' => '5',
    'authors[0]' => 'Eve Updated', 'cover' => new CURLFile($coverPath2, 'image/jpeg', 'book_cover2.jpg'),
], $adminJar, true);
$covRel2 = sql("SELECT CoverImage FROM Books WHERE ISBN = '$newIsbn3'");
trackUpload($covRel2);
clearstatcache();
check('replace cover deletes old and writes new', $rRep['status'] === 200 && $covRel2 !== $covRel1 && !is_file($ROOT . '/uploads/' . $covRel1) && is_file($ROOT . '/uploads/' . $covRel2), 'status=' . $rRep['status'] . ' old=' . $covRel1 . ' new=' . $covRel2 . ' oldExists=' . (is_file($ROOT . '/uploads/' . $covRel1) ? '1' : '0'));
sql("UPDATE Books SET StockQuantity = 8 WHERE ISBN = '$newIsbn1'");
$rOrigKeep = call('POST', '/books/update.php', array_merge($bBase, ['originalStockQuantity' => 10, 'stockQuantity' => 10, 'title' => 'Stale Form']), $adminJar);
check('originalStockQuantity unchanged keeps live stock 8', $rOrigKeep['status'] === 200 && (int) ($rOrigKeep['json']['data']['stockQuantity'] ?? -1) === 8);
$rOrigChange = call('POST', '/books/update.php', array_merge($bBase, ['originalStockQuantity' => 10, 'stockQuantity' => 20]), $adminJar);
check('originalStockQuantity changed sets stock 20', $rOrigChange['status'] === 200 && (int) ($rOrigChange['json']['data']['stockQuantity'] ?? -1) === 20);
$poBefore = (int) sql("SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '$newIsbn1' AND Status = 'Pending'");
$rDrop = call('POST', '/books/update.php', array_merge($bBase, ['stockQuantity' => 3]), $adminJar);
$poAfter = (int) sql("SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '$newIsbn1' AND Status = 'Pending'");
check('update stock below threshold creates 1 pending order qty 10', $rDrop['status'] === 200 && $poAfter === $poBefore + 1 && sql("SELECT Quantity FROM Publisher_Orders WHERE ISBN = '$newIsbn1' ORDER BY PublisherOrderID DESC LIMIT 1") === '10');
check('update unknown isbn 404', call('POST', '/books/update.php', array_merge($bBase, ['isbn' => '9789999888888']), $adminJar)['status'] === 404);

startGroup('G10 Publishers and publisher orders');
resetDemo();
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$pr = call('POST', '/publishers/save.php', ['publisherId' => null, 'publisherName' => 'Delta Books', 'address' => '10 Tanta Street, Delta', 'phone' => '01055556666'], $adminJar);
$newPubId = (int) ($pr['json']['data']['publisherId'] ?? 0);
check('create publisher 200', $pr['status'] === 200 && $newPubId > 0);
check('update publisher 200', call('POST', '/publishers/save.php', ['publisherId' => $newPubId, 'publisherName' => 'Delta Books Edit', 'address' => '11 Tanta Street, Delta', 'phone' => '01055556667'], $adminJar)['status'] === 200);
check('update unknown publisher 404', call('POST', '/publishers/save.php', ['publisherId' => 99999, 'publisherName' => 'Missing', 'address' => '11 Tanta Street', 'phone' => '01055556667'], $adminJar)['status'] === 404);
foreach ([0, -1, 'abc', '', 1.5, []] as $badId) {
    check('bad publisherId ' . json_encode($badId) . ' 400', call('POST', '/publishers/save.php', ['publisherId' => $badId, 'publisherName' => 'Bad', 'address' => '11 Tanta Street', 'phone' => '01055556667'], $adminJar)['status'] === 400);
}
check('list publishers 6', count(call('GET', '/publishers/list.php', null, $adminJar)['json']['data'] ?? []) === 6);
check('list po all 6', count(call('GET', '/publisher-orders/list.php', null, $adminJar)['json']['data'] ?? []) === 6);
check('list po Pending 3', count(call('GET', '/publisher-orders/list.php?status=Pending', null, $adminJar)['json']['data'] ?? []) === 3);
check('list po Confirmed 3', count(call('GET', '/publisher-orders/list.php?status=Confirmed', null, $adminJar)['json']['data'] ?? []) === 3);
check('list po invalid status 400', call('GET', '/publisher-orders/list.php?status=Bogus', null, $adminJar)['status'] === 400);
$poStockBefore = (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780132350884'");
check('confirm pending po 200', call('POST', '/publisher-orders/confirm.php', ['publisherOrderId' => 2], $adminJar)['status'] === 200);
$poStockAfter = (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780132350884'");
check('stock increased by 10', $poStockAfter === $poStockBefore + 10);
check('confirm again 409', call('POST', '/publisher-orders/confirm.php', ['publisherOrderId' => 2], $adminJar)['status'] === 409);
check('stock unchanged on second confirm', (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780132350884'") === $poStockAfter);
check('confirm unknown po 404', call('POST', '/publisher-orders/confirm.php', ['publisherOrderId' => 99999], $adminJar)['status'] === 404);
$po3Before = (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780500239513'");
$poReqs = [];
for ($i = 0; $i < 5; $i++) {
    $poReqs[] = ['path' => '/publisher-orders/confirm.php', 'jar' => $adminJar, 'body' => ['publisherOrderId' => 3]];
}
$poRes = callParallel($poReqs);
$po200 = 0;
$po409 = 0;
foreach ($poRes as $res) {
    if ($res['status'] === 200) {
        $po200++;
    } elseif ($res['status'] === 409) {
        $po409++;
    }
}
check('5 parallel confirms: 1x200 4x409', $po200 === 1 && $po409 === 4, '200=' . $po200 . ' 409=' . $po409);
check('po3 stock rose once by 10', (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780500239513'") === $po3Before + 10);

startGroup('G11 Cart');
resetDemo();
$clientJar = loginAs('client_main', 'client_01', $PASS, 'Client')['jar'];
$client2Jar = loginAs('client_two', 'client_02', $PASS, 'Client')['jar'];
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$vc = call('GET', '/cart/view.php', null, $clientJar);
check('empty cart 200 total 0', $vc['status'] === 200 && count($vc['json']['data']['items'] ?? ['x']) === 0 && ($vc['json']['data']['totalAmount'] ?? -1) == 0);
check('add book 200', call('POST', '/cart/add.php', ['isbn' => '9780500296011', 'quantity' => 1], $clientJar)['status'] === 200);
check('add same book accumulates 200', call('POST', '/cart/add.php', ['isbn' => '9780500296011', 'quantity' => 2], $clientJar)['status'] === 200);
$vc = call('GET', '/cart/view.php', null, $clientJar);
$dbUnitCents = (int) round(((float) sql("SELECT Price FROM Books WHERE ISBN = '9780500296011'")) * 100);
check('cart qty 3 exact total from db cents', ($vc['json']['data']['items'][0]['quantity'] ?? 0) === 3 && (int) round(((float) ($vc['json']['data']['totalAmount'] ?? 0)) * 100) === $dbUnitCents * 3);
foreach ([0, -1, 1.5, '2abc', '', null, true, [], 100001, '99999999999999999999'] as $bq) {
    $rb = call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => $bq], $clientJar);
    check('bad cart qty ' . json_encode($bq) . ' 400', $rb['status'] === 400, 'got ' . $rb['status']);
}
check('add exact stock 4 (total 4/4) 200', call('POST', '/cart/add.php', ['isbn' => '9780500296011', 'quantity' => 1], $clientJar)['status'] === 200);
$over = call('POST', '/cart/add.php', ['isbn' => '9780500296011', 'quantity' => 1], $clientJar);
check('add over stock 409 Only', $over['status'] === 409 && strpos($over['json']['message'] ?? '', 'Only') !== false, $over['raw']);
check('add unknown 13-digit isbn 404', call('POST', '/cart/add.php', ['isbn' => '1111111111111', 'quantity' => 1], $clientJar)['status'] === 404);
check('add bad isbn format 400', call('POST', '/cart/add.php', ['isbn' => '123', 'quantity' => 1], $clientJar)['status'] === 400);
check('update qty 2 200', call('POST', '/cart/update.php', ['isbn' => '9780500296011', 'quantity' => 2], $clientJar)['status'] === 200);
check('update over stock 409', call('POST', '/cart/update.php', ['isbn' => '9780500296011', 'quantity' => 5], $clientJar)['status'] === 409);
check('remove existing 200', call('POST', '/cart/remove.php', ['isbn' => '9780500296011'], $clientJar)['status'] === 200);
check('remove again idempotent 200', call('POST', '/cart/remove.php', ['isbn' => '9780500296011'], $clientJar)['status'] === 200);
check('admin cart 403', call('GET', '/cart/view.php', null, $adminJar)['status'] === 403);
call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 1], $clientJar);
check('two users separate carts', count(call('GET', '/cart/view.php', null, $client2Jar)['json']['data']['items'] ?? ['x']) === 0);
call('POST', '/cart/remove.php', ['isbn' => '9780134685991'], $clientJar);
$addReqs = [];
for ($i = 0; $i < 10; $i++) {
    $addReqs[] = ['path' => '/cart/add.php', 'jar' => $client2Jar, 'body' => ['isbn' => '9780500296011', 'quantity' => 1]];
}
$addRes = callParallel($addReqs);
$add200 = 0;
foreach ($addRes as $res) {
    if ($res['status'] === 200) {
        $add200++;
    }
}
$finalQty = (int) (call('GET', '/cart/view.php', null, $client2Jar)['json']['data']['items'][0]['quantity'] ?? 0);
check('10 parallel adds: qty equals 200s and <= stock 4', $finalQty === $add200 && $finalQty === 4, '200s=' . $add200 . ' qty=' . $finalQty);

startGroup('G12 Checkout');
resetDemo();
$adminJar = loginAs('admin_main', 'admin_one', $PASS, 'Admin')['jar'];
$c1Jar = loginAs('c1_co', 'client_01', $PASS, 'Client')['jar'];
$card13 = makeLuhn('4111', 13);
$card19 = makeLuhn('4111', 19);
$validCards = ['4111111111111111', '5555555555554444', '378282246310005', $card13, $card19, '4111 1111-1111 1111'];
$curExp = monthOffset(0);
$nextExp = monthOffset(1);
$prevExp = monthOffset(-1);
foreach ($validCards as $vcNum) {
    $USED_CARDS[] = str_replace([' ', '-'], '', $vcNum);
    call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 1], $c1Jar);
    $rc = call('POST', '/orders/checkout.php', ['cardNumber' => $vcNum, 'expiry' => $nextExp], $c1Jar);
    check('valid card ' . strlen(str_replace([' ', '-'], '', $vcNum)) . 'd succeeds', $rc['status'] === 200, $rc['raw']);
}
for ($i = 0; $i < 200; $i++) {
    $good = makeLuhn('4532', 16);
    $pos = $i % 16;
    $d = ((int) $good[$pos] + 1) % 10;
    $bad = substr_replace($good, (string) $d, $pos, 1);
    $rb = call('POST', '/orders/checkout.php', ['cardNumber' => $bad, 'expiry' => $nextExp], $c1Jar);
    check('invalid luhn #' . $i . ' 400', $rb['status'] === 400, 'got ' . $rb['status']);
}
foreach (['411111111111111a', '411111111119', '41111111111111111101', ''] as $bc) {
    check('bad card format 400', call('POST', '/orders/checkout.php', ['cardNumber' => $bc, 'expiry' => $nextExp], $c1Jar)['status'] === 400);
}
foreach ([$prevExp, '00/30', '13/30', '1/30', '12-30', '12/2030', '', null] as $be) {
    check('bad expiry ' . json_encode($be) . ' 400', call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $be], $c1Jar)['status'] === 400);
}
check('empty cart checkout 400', call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $curExp], $c1Jar)['status'] === 400);
sql("UPDATE Users SET ShippingAddress = '   ' WHERE UserID = 3");
call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 1], $c1Jar);
$ordersBefore = (int) sql('SELECT COUNT(*) FROM Customer_Orders');
check('blank address checkout 400', call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $curExp], $c1Jar)['status'] === 400);
check('no order created on blank addr', (int) sql('SELECT COUNT(*) FROM Customer_Orders') === $ordersBefore);
check('cart intact on blank addr', count(call('GET', '/cart/view.php', null, $c1Jar)['json']['data']['items'] ?? []) === 1);
sql("UPDATE Users SET ShippingAddress = '12 Stanley St, Alexandria' WHERE UserID = 3");
call('POST', '/cart/add.php', ['isbn' => '9780262033848', 'quantity' => 2], $c1Jar);
$oldPriceStock = (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780262033848'");
$coRes = call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $curExp], $c1Jar);
$newOrderId = (int) ($coRes['json']['data']['orderId'] ?? 0);
check('checkout snapshot response shape', $coRes['status'] === 200 && $newOrderId > 0 && (int) ($coRes['json']['data']['customerId'] ?? 0) === 3 && preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $coRes['json']['data']['orderDate'] ?? '') && (float) ($coRes['json']['data']['totalAmount'] ?? 0) === 700.0);
check('stock decreased after checkout', (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780262033848'") === $oldPriceStock - 2);
check('threshold crossed created 1 pending po qty 10', (int) sql("SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '9780262033848' AND Status = 'Pending' AND Quantity = 10") === 1);
check('cart emptied after checkout', count(call('GET', '/cart/view.php', null, $c1Jar)['json']['data']['items'] ?? ['x']) === 0);
sql("UPDATE Books SET Price = 999.00 WHERE ISBN = '9780262033848'");
$hist = call('GET', '/orders/my-orders.php?orderId=' . $newOrderId, null, $c1Jar);
$snapPrice = 0;
foreach ($hist['json']['data'][0]['items'] ?? [] as $it) {
    if ($it['isbn'] === '9780262033848') {
        $snapPrice = (float) $it['unitPrice'];
    }
}
check('historical unitPrice stays 250 after book price change', $snapPrice === 250.0, 'got ' . $snapPrice);
$dumpOut = [];
exec('"' . $MYSQLDUMP . '" -u root OrderProcessingSystem', $dumpOut);
$dumpText = implode("\n", $dumpOut);
$errLog = is_file('C:\\xampp\\apache\\logs\\error.log') ? file_get_contents('C:\\xampp\\apache\\logs\\error.log') : '';
foreach ($USED_CARDS as $uc) {
    check('card not in db dump ' . substr($uc, -4), strpos($dumpText, $uc) === false);
    check('card not in apache error log ' . substr($uc, -4), strpos($errLog, $uc) === false);
}
call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 1], $c1Jar);
call('POST', '/cart/add.php', ['isbn' => '9780142437230', 'quantity' => 1], $c1Jar);
$sBefore = (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780134685991'");
$oBefore = (int) sql('SELECT COUNT(*) FROM Customer_Orders');
sql("UPDATE Books SET StockQuantity = 0 WHERE ISBN = '9780142437230'");
$failCo = call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $nextExp], $c1Jar);
check('partial oos checkout 409 naming book', $failCo['status'] === 409 && strpos($failCo['json']['message'] ?? '', 'Stories of Wisdom') !== false, $failCo['raw']);
check('partial oos rollback: no order', (int) sql('SELECT COUNT(*) FROM Customer_Orders') === $oBefore);
check('partial oos rollback: book1 stock untouched', (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780134685991'") === $sBefore);
check('partial oos rollback: cart intact', count(call('GET', '/cart/view.php', null, $c1Jar)['json']['data']['items'] ?? []) === 2);
check('admin checkout 403', call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $nextExp], $adminJar)['status'] === 403);
$dblJar = loginAs('dbl_co', 'client_02', $PASS, 'Client')['jar'];
call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 1], $dblJar);
$oDblBefore = (int) sql('SELECT COUNT(*) FROM Customer_Orders');
$dblRes = callParallel([
    ['path' => '/orders/checkout.php', 'jar' => $dblJar, 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]],
    ['path' => '/orders/checkout.php', 'jar' => $dblJar, 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]],
]);
$dbl200 = ($dblRes[0]['status'] === 200 ? 1 : 0) + ($dblRes[1]['status'] === 200 ? 1 : 0);
check('double simultaneous checkout creates 1 order', $dbl200 === 1 && (int) sql('SELECT COUNT(*) FROM Customer_Orders') === $oDblBefore + 1, '200s=' . $dbl200);

startGroup('G13 Concurrency on stock');
resetDemo();
$cJars = [];
for ($i = 1; $i <= 10; $i++) {
    $uName = $i <= 8 ? 'client_0' . $i : 'conc_c' . $i;
    if ($i > 8) {
        $j = resetJar('conc_' . $i);
        call('POST', '/auth/register.php', [
            'accountType' => 'Client', 'username' => $uName, 'password' => $PASS,
            'firstName' => 'Conc', 'lastName' => 'User', 'email' => $uName . '@alexbook.local',
            'phone' => '0108888000' . $i, 'shippingAddress' => '20 Race Street, Alex',
        ], $j);
        $cJars[$i] = $j;
    } else {
        $cJars[$i] = loginAs('conc_' . $i, $uName, $PASS, 'Client')['jar'];
    }
}
$ns = [2, 5, 10];
for ($round = 1; $round <= 20; $round++) {
    $n = $ns[$round % 3];
    sql("UPDATE Books SET StockQuantity = 1 WHERE ISBN = '9780307277671'");
    $reqs = [];
    for ($i = 1; $i <= $n; $i++) {
        call('POST', '/cart/add.php', ['isbn' => '9780307277671', 'quantity' => 1], $cJars[$i]);
        $reqs[] = ['path' => '/orders/checkout.php', 'jar' => $cJars[$i], 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]];
    }
    $res = callParallel($reqs);
    $wins = 0;
    $conflicts = 0;
    foreach ($res as $r) {
        if ($r['status'] === 200) {
            $wins++;
        } elseif ($r['status'] === 409) {
            $conflicts++;
        }
    }
    check('stock-1 race r' . $round . ' N=' . $n . ' 1 win', $wins === 1 && $conflicts === $n - 1, 'wins=' . $wins . ' 409=' . $conflicts);
    check('stock-1 race r' . $round . ' stock is 0', sql("SELECT StockQuantity FROM Books WHERE ISBN = '9780307277671'") === '0');
    foreach ($res as $idx => $r) {
        if ($r['status'] !== 200) {
            call('POST', '/cart/remove.php', ['isbn' => '9780307277671'], $cJars[$idx + 1]);
        }
    }
}
$isbnA = '9780134685991';
$isbnB = '9780500203798';
for ($round = 1; $round <= 30; $round++) {
    sql("UPDATE Books SET StockQuantity = 100 WHERE ISBN IN ('$isbnA', '$isbnB')");
    call('POST', '/cart/add.php', ['isbn' => $isbnA, 'quantity' => 1], $cJars[1]);
    call('POST', '/cart/add.php', ['isbn' => $isbnB, 'quantity' => 1], $cJars[1]);
    call('POST', '/cart/add.php', ['isbn' => $isbnB, 'quantity' => 1], $cJars[2]);
    call('POST', '/cart/add.php', ['isbn' => $isbnA, 'quantity' => 1], $cJars[2]);
    $res = callParallel([
        ['path' => '/orders/checkout.php', 'jar' => $cJars[1], 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]],
        ['path' => '/orders/checkout.php', 'jar' => $cJars[2], 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]],
    ]);
    $okCount = ($res[0]['status'] === 200 ? 1 : 0) + ($res[1]['status'] === 200 ? 1 : 0);
    $no500 = $res[0]['status'] !== 500 && $res[1]['status'] !== 500;
    check('deadlock r' . $round . ' both succeed no 500', $no500 && $okCount === 2, 's0=' . $res[0]['status'] . ' s1=' . $res[1]['status']);
}
check('no negative stock anywhere', sql('SELECT COUNT(*) FROM Books WHERE StockQuantity < 0') === '0');

startGroup('G14 My orders');
resetDemo();
$c1Jar = loginAs('mo1', 'client_01', $PASS, 'Client')['jar'];
$c2Jar = loginAs('mo2', 'client_02', $PASS, 'Client')['jar'];
$adminJar = loginAs('mo_adm', 'admin_one', $PASS, 'Admin')['jar'];
$mo = call('GET', '/orders/my-orders.php?customerId=4&userId=4', null, $c1Jar);
$orders = $mo['json']['data'] ?? [];
check('my-orders ignores customerId/userId', $mo['status'] === 200 && count($orders) === 4);
$prevDate = '';
$orderOk = true;
$sumOk = true;
$ownOk = true;
foreach ($orders as $ord) {
    if ((int) $ord['customerId'] !== 3) {
        $ownOk = false;
    }
    if ($prevDate !== '' && strcmp($prevDate, $ord['orderDate']) < 0) {
        $orderOk = false;
    }
    $prevDate = $ord['orderDate'];
    $sumCents = 0;
    foreach ($ord['items'] as $it) {
        $lineCents = (int) round($it['unitPrice'] * 100) * (int) $it['quantity'];
        if ((int) round($it['lineTotal'] * 100) !== $lineCents) {
            $sumOk = false;
        }
        $sumCents += $lineCents;
        check('item keys present', isset($it['isbn'], $it['title'], $it['category'], $it['quantity'], $it['unitPrice'], $it['lineTotal']) && array_key_exists('coverUrl', $it));
    }
    if ((int) round($ord['totalAmount'] * 100) !== $sumCents) {
        $sumOk = false;
    }
}
check('my-orders own only', $ownOk);
check('my-orders newest first', $orderOk);
check('my-orders totals match sum', $sumOk);
$single = call('GET', '/orders/my-orders.php?orderId=1', null, $c1Jar);
check('own orderId returns 1', $single['status'] === 200 && count($single['json']['data'] ?? []) === 1);
check('other client orderId 404', call('GET', '/orders/my-orders.php?orderId=1', null, $c2Jar)['status'] === 404);
foreach (['0', '-1', 'abc', '1.5', '', '99999999999999999999'] as $bo) {
    check('bad orderId ' . $bo . ' 400', call('GET', '/orders/my-orders.php?orderId=' . urlencode($bo), null, $c1Jar)['status'] === 400);
}
check('admin my-orders 403', call('GET', '/orders/my-orders.php', null, $adminJar)['status'] === 403);
check('anon my-orders 401', call('GET', '/orders/my-orders.php')['status'] === 401);

startGroup('G15 Logout and cart');
resetDemo();
$lgJar = loginAs('lg1', 'client_01', $PASS, 'Client')['jar'];
call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 2], $lgJar);
check('logout clears cart 200', call('POST', '/auth/logout.php', [], $lgJar)['status'] === 200);
$lgJar = loginAs('lg1b', 'client_01', $PASS, 'Client')['jar'];
check('cart empty after relogin', count(call('GET', '/cart/view.php', null, $lgJar)['json']['data']['items'] ?? ['x']) === 0);
check('logout with no session 200', call('POST', '/auth/logout.php', [])['status'] === 200);
check('logout twice 200', call('POST', '/auth/logout.php', [], $lgJar)['status'] === 200);
$admLg = loginAs('lg_adm', 'admin_one', $PASS, 'Admin')['jar'];
check('admin logout 200', call('POST', '/auth/logout.php', [], $admLg)['status'] === 200);

startGroup('G16 Security');
resetDemo();
$adminJar = loginAs('sec_adm', 'admin_one', $PASS, 'Admin')['jar'];
$c1Jar = loginAs('sec_c1', 'client_01', $PASS, 'Client')['jar'];
$c2Jar = loginAs('sec_c2', 'client_02', $PASS, 'Client')['jar'];
$secPayloads = [
    "' OR '1'='1",
    "'; DROP TABLE Users; --",
    '"><script>alert(1)</script>',
    str_repeat('Z', 5000),
    "abc\0def",
    '../../etc/passwd',
    "\u{202E}evil",
];
foreach ($secPayloads as $idx => $pl) {
    $r1 = call('POST', '/auth/register.php', ['accountType' => 'Client', 'username' => $pl, 'password' => $PASS, 'firstName' => $pl, 'lastName' => $pl, 'email' => $pl, 'phone' => $pl, 'shippingAddress' => $pl]);
    check('sec register #' . $idx . ' not 500', $r1['status'] !== 500 && stripos($r1['raw'], 'SQLSTATE') === false);
    $r2 = call('POST', '/auth/login.php', ['accountType' => 'Client', 'username' => $pl, 'password' => $pl]);
    check('sec login #' . $idx . ' not 500', $r2['status'] !== 500 && stripos($r2['raw'], 'SQLSTATE') === false);
    $r3 = call('POST', '/publishers/save.php', ['publisherId' => null, 'publisherName' => $pl, 'address' => $pl, 'phone' => $pl], $adminJar);
    check('sec publisher #' . $idx . ' not 500', $r3['status'] !== 500 && stripos($r3['raw'], 'SQLSTATE') === false);
}
$quotePub = call('POST', '/publishers/save.php', ['publisherId' => null, 'publisherName' => "O'Brien & Co", 'address' => '10 Safe Rd, Alex', 'phone' => '01077778888'], $adminJar);
check('stored special chars roundtrip unchanged', ($quotePub['json']['data']['publisherName'] ?? '') === "O'Brien & Co");
check('Users table still exists', (int) sql('SELECT COUNT(*) FROM Users') === 10);
$polyPath = tempFile('polyglot.php', $PNG_BYTES . '<?php echo "POLYGLOT_" . (4000 + 5876); ?>');
$polyRes = call('POST', '/profile/update.php', [
    'firstName' => 'Omar', 'lastName' => 'Ali', 'email' => 'client1@alexbook.local', 'phone' => '01100000001',
    'shippingAddress' => '12 Stanley St, Alexandria',
    'profileImage' => new CURLFile($polyPath, 'image/png', '../../evil.php'),
], $c1Jar, true);
$polyRel = $polyRes['json']['data']['profileImage'] ?? '';
trackUpload($polyRel);
check('polyglot saved safely with png ext and no traversal', $polyRes['status'] === 200 && strpos($polyRel, 'users/u3_') === 0 && substr($polyRel, -4) === '.png', $polyRes['raw']);
if ($polyRel !== '') {
    $polyGet = callRaw($HOST . '/uploads/' . $polyRel);
    check('polyglot never executes PHP', strpos($polyGet['raw'], 'POLYGLOT_9876') === false && strpos($polyGet['contentType'], 'image/png') === 0, 'ct=' . $polyGet['contentType']);
}
foreach (['/uploads/books/', '/uploads/users/'] as $dir) {
    $dr = callRaw($HOST . $dir);
    check('directory listing blocked ' . $dir, $dr['status'] === 403 || stripos($dr['raw'], 'Index of') === false);
}
foreach (['/backend/queries/users.php', '/backend/core/http.php'] as $src) {
    $sr = callRaw($HOST . $src);
    check('source not leaked ' . $src, strpos($sr['raw'], '<?php') === false && strpos($sr['raw'], 'function ') === false);
}
check('IDOR client2 cannot read client1 order', call('GET', '/orders/my-orders.php?orderId=1', null, $c2Jar)['status'] === 404);
$idorProf = call('POST', '/profile/update.php', ['userId' => 3, 'role' => 'Admin', 'firstName' => 'Salma', 'lastName' => 'Mahmoud', 'email' => 'client2@alexbook.local', 'phone' => '01100000002', 'shippingAddress' => '45 Gleem Bay, Alexandria'], $c2Jar);
check('IDOR client2 cannot edit client1', $idorProf['status'] === 200 && sql("SELECT FirstName FROM Users WHERE UserID = 3") === 'Omar' && sql("SELECT Role FROM Users WHERE UserID = 4") === 'Client');

startGroup('G17 End-to-end flows');
resetDemo();
$e2eCli = resetJar('e2e_cli');
check('E2E1 register', call('POST', '/auth/register.php', ['accountType' => 'Client', 'username' => 'e2e_reader', 'password' => $PASS, 'firstName' => 'Ede', 'lastName' => 'Reader', 'email' => 'e2e@alexbook.local', 'phone' => '01033334444', 'shippingAddress' => '5 E2E Lane, Alex'], $e2eCli)['status'] === 200);
check('E2E1 edit profile', call('POST', '/profile/update.php', ['firstName' => 'Ede Edit', 'lastName' => 'Reader', 'email' => 'e2e@alexbook.local', 'phone' => '01033334444', 'shippingAddress' => '6 E2E Lane, Alex'], $e2eCli)['status'] === 200);
$e2eSearch = call('GET', '/books/search.php?title=Effective', null, $e2eCli);
check('E2E1 search', $e2eSearch['status'] === 200 && count($e2eSearch['json']['data'] ?? []) === 1);
check('E2E1 add cart', call('POST', '/cart/add.php', ['isbn' => '9780134685991', 'quantity' => 1], $e2eCli)['status'] === 200);
check('E2E1 update qty', call('POST', '/cart/update.php', ['isbn' => '9780134685991', 'quantity' => 2], $e2eCli)['status'] === 200);
$e2eCo = call('POST', '/orders/checkout.php', ['cardNumber' => '4111111111111111', 'expiry' => $nextExp], $e2eCli);
check('E2E1 checkout', $e2eCo['status'] === 200);
check('E2E1 view order', count(call('GET', '/orders/my-orders.php', null, $e2eCli)['json']['data'] ?? []) === 1);
check('E2E1 logout', call('POST', '/auth/logout.php', [], $e2eCli)['status'] === 200);
check('E2E1 relogin cart empty', call('POST', '/auth/login.php', ['accountType' => 'Client', 'username' => 'e2e_reader', 'password' => $PASS], $e2eCli)['status'] === 200 && count(call('GET', '/cart/view.php', null, $e2eCli)['json']['data']['items'] ?? ['x']) === 0);

$e2eAdm = loginAs('e2e_adm', 'admin_one', $PASS, 'Admin')['jar'];
$tIsbn = '9789999777771';
check('E2E3 add book', call('POST', '/books/create.php', ['isbn' => $tIsbn, 'title' => 'Trigger E2E', 'publisherId' => 1, 'publicationYear' => 2025, 'price' => '50.00', 'category' => 'Science', 'stockQuantity' => 10, 'threshold' => 5, 'authors' => ['Trigger Author']], $e2eAdm)['status'] === 200);
check('E2E3 drop below threshold', call('POST', '/books/update.php', ['isbn' => $tIsbn, 'title' => 'Trigger E2E', 'publisherId' => 1, 'publicationYear' => 2025, 'price' => '50.00', 'category' => 'Science', 'stockQuantity' => 4, 'threshold' => 5, 'authors' => ['Trigger Author']], $e2eAdm)['status'] === 200);
$e2ePoId = (int) sql("SELECT PublisherOrderID FROM Publisher_Orders WHERE ISBN = '$tIsbn' AND Status = 'Pending'");
check('E2E3 exactly 1 pending po', (int) sql("SELECT COUNT(*) FROM Publisher_Orders WHERE ISBN = '$tIsbn'") === 1 && $e2ePoId > 0);
check('E2E3 confirm po rises stock to 14', call('POST', '/publisher-orders/confirm.php', ['publisherOrderId' => $e2ePoId], $e2eAdm)['status'] === 200 && (int) sql("SELECT StockQuantity FROM Books WHERE ISBN = '$tIsbn'") === 14);

check('E2E4 admin denied client orders', call('GET', '/orders/my-orders.php', null, $e2eAdm)['status'] === 403);
skipItem('G17 Flow 4 admin customer browser', 'Person 4 not implemented');
skipItem('G17 Flow 5 reports', 'Person 4 not implemented');
sql("UPDATE Books SET StockQuantity = 1 WHERE ISBN = '$tIsbn'");
$e2eC2 = loginAs('e2e_c2', 'client_02', $PASS, 'Client')['jar'];
call('POST', '/cart/add.php', ['isbn' => $tIsbn, 'quantity' => 1], $e2eCli);
call('POST', '/cart/add.php', ['isbn' => $tIsbn, 'quantity' => 1], $e2eC2);
$e2eRace = callParallel([
    ['path' => '/orders/checkout.php', 'jar' => $e2eCli, 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]],
    ['path' => '/orders/checkout.php', 'jar' => $e2eC2, 'body' => ['cardNumber' => '4111111111111111', 'expiry' => $nextExp]],
]);
$e2eWins = ($e2eRace[0]['status'] === 200 ? 1 : 0) + ($e2eRace[1]['status'] === 200 ? 1 : 0);
check('E2E6 last copy race 1 winner stock 0', $e2eWins === 1 && sql("SELECT StockQuantity FROM Books WHERE ISBN = '$tIsbn'") === '0');

startGroup('G18 Frontend and proxy smoke');
resetDemo();
$feOut = [];
$feCode = 0;
exec('cd /d "' . $ROOT . '\\frontend" && npm run lint', $feOut, $feCode);
check('npm run lint exit 0', $feCode === 0, implode(' ', $feOut));
$fbOut = [];
$fbCode = 0;
exec('cd /d "' . $ROOT . '\\frontend" && npm run build', $fbOut, $fbCode);
check('npm run build exit 0', $fbCode === 0, implode(' ', $fbOut));
$mockOut = [];
exec('cd /d "' . $ROOT . '" && git grep -n "useMocks" frontend/src', $mockOut);
$onlyAdmin = count($mockOut) > 0;
foreach ($mockOut as $line) {
    if (strpos($line, 'frontend/src/admin/api.js') !== 0) {
        $onlyAdmin = false;
    }
}
check('useMocks only in admin/api.js', $onlyAdmin, implode(' | ', $mockOut));
$covAdm = loginAs('proxy_cov_adm', 'admin_one', $PASS, 'Admin')['jar'];
$covFile = tempFile('proxy_cover.png', $PNG_BYTES);
$covUp = call('POST', '/books/update.php', [
    'isbn' => '9780134685991', 'title' => 'Effective Systems', 'publisherId' => '1', 'publicationYear' => '2019',
    'price' => '200.00', 'category' => 'Science', 'stockQuantity' => '20', 'threshold' => '5',
    'authors[0]' => 'Tarek El-Masry', 'authors[1]' => 'Laila Hassan', 'authors[2]' => 'Karim Mansour',
    'cover' => new CURLFile($covFile, 'image/png', 'proxy_cover.png'),
], $covAdm, true);
$proxyCovUrl = $covUp['json']['data']['coverUrl'] ?? '';
$proxyCovRel = sql("SELECT CoverImage FROM Books WHERE ISBN = '9780134685991'");
trackUpload($proxyCovRel);
$viteBin = $ROOT . '\\frontend\\node_modules\\vite\\bin\\vite.js';
$desc = [0 => ['pipe', 'r'], 1 => ['file', $TMP . '\\vite_out.log', 'w'], 2 => ['file', $TMP . '\\vite_err.log', 'w']];
$proc = proc_open('node "' . $viteBin . '" --port 5173', $desc, $pipes, $ROOT . '\\frontend');
$viteUp = false;
for ($i = 0; $i < 40; $i++) {
    $pr = callRaw('http://localhost:5173/api/ping.php');
    if ($pr['status'] === 200) {
        $viteUp = true;
        break;
    }
    usleep(250000);
}
check('vite proxy ping 200', $viteUp);
if ($viteUp) {
    $pJar = resetJar('proxy_user');
    $pLogin = call('POST', '/api/auth/login.php', ['accountType' => 'Client', 'username' => 'client_01', 'password' => $PASS], $pJar, false, null, [], 'http://localhost:5173', false);
    check('vite proxy login 200', $pLogin['status'] === 200);
    $pMe = call('GET', '/api/auth/me.php', null, $pJar, false, null, [], 'http://localhost:5173', false);
    check('vite proxy me 200', $pMe['status'] === 200 && ($pMe['json']['data']['role'] ?? '') === 'Client');
    $pCov = callRaw('http://localhost:5173' . $proxyCovUrl);
    check('vite proxy cover image 200', $pCov['status'] === 200 && strpos($pCov['contentType'], 'image/') === 0, 'status=' . $pCov['status'] . ' ct=' . $pCov['contentType']);
}
if (is_resource($proc)) {
    $st = proc_get_status($proc);
    exec('taskkill /F /T /PID ' . (int) $st['pid'] . ' >NUL 2>&1');
    proc_close($proc);
}

startGroup('G19 Static checks');
$phpFiles = [];
$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($ROOT . '\\backend'));
foreach ($it as $f) {
    if ($f->isFile() && strtolower($f->getExtension()) === 'php') {
        $phpFiles[] = $f->getPathname();
    }
}
foreach ($phpFiles as $pf) {
    $lOut = [];
    $lCode = 0;
    exec('"' . $PHP . '" -l "' . $pf . '"', $lOut, $lCode);
    check('php -l ' . basename($pf), $lCode === 0, implode(' ', $lOut));
}
$gOut = [];
exec('cd /d "' . $ROOT . '" && git grep -n "\\$pdo" backend/api backend/queries backend/core', $gOut);
check('no $pdo outside database.php', count($gOut) === 0, implode(' | ', $gOut));
$gOut = [];
exec('cd /d "' . $ROOT . '" && git grep -n "\\[cite" backend/', $gOut);
check('no [cite in backend/', count($gOut) === 0, implode(' | ', $gOut));
$gOut = [];
exec('cd /d "' . $ROOT . '" && git grep -nE "(SELECT|INSERT INTO|UPDATE .* SET|DELETE FROM)" backend/api', $gOut);
check('no SQL in backend/api', count($gOut) === 0, implode(' | ', $gOut));
$gOut = [];
exec('cd /d "' . $ROOT . '" && git grep -nE "[\'\"]PasswordHash[\'\"]\\s*=>|return.*PasswordHash" backend/api', $gOut);
check('no endpoint returns PasswordHash', count($gOut) === 0, implode(' | ', $gOut));
$gOut = [];
exec('cd /d "' . $ROOT . '" && git grep -nE "^\\s*(//|#|/\\*|\\*|--)" -- "*.php" "*.sql" "*.bat"', $gOut);
check('no comments in php/sql/bat', count($gOut) === 0, implode(' | ', $gOut));

cleanupUploads();
resetDemo();
foreach (glob($TMP . DIRECTORY_SEPARATOR . '*') ?: [] as $tf) {
    @unlink($tf);
}
@rmdir($TMP);

$totalPass = 0;
$totalFail = 0;
$elapsed = round(microtime(true) - $START_TIME, 2);

$md = "# Test Results\n\n";
$md .= "- Run timestamp: " . date('Y-m-d H:i:s') . "\n";
$md .= "- Runtime: " . $elapsed . "s\n\n";
$md .= "| Group | Pass | Fail |\n";
$md .= "| :--- | ---: | ---: |\n";
echo PHP_EOL . '=== SUMMARY ===' . PHP_EOL;
foreach ($STATS as $g => $st) {
    $totalPass += $st['pass'];
    $totalFail += $st['fail'];
    echo sprintf('%-35s PASS=%-5d FAIL=%d', $g, $st['pass'], $st['fail']) . PHP_EOL;
    $md .= '| ' . $g . ' | ' . $st['pass'] . ' | ' . $st['fail'] . " |\n";
}
$total = $totalPass + $totalFail;
$md .= '| **TOTAL** | **' . $totalPass . '** | **' . $totalFail . "** |\n\n";
$md .= "Total assertions: " . $total . "\n";
if (count($SKIPPED) > 0) {
    $md .= "\n## Skipped\n\n";
    foreach ($SKIPPED as $sk) {
        $md .= '- ' . $sk . "\n";
    }
}
if (count($FAILURES) > 0) {
    $md .= "\n## Failures\n\n";
    foreach ($FAILURES as $fl) {
        $md .= '- ' . $fl . "\n";
    }
}
file_put_contents($ROOT . '/tests/RESULTS.md', $md);
echo 'TOTAL: ' . $total . ', PASSED: ' . $totalPass . ', FAILED: ' . $totalFail . ', TIME: ' . $elapsed . 's' . PHP_EOL;
exit($totalFail > 0 ? 1 : 0);
