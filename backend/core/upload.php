<?php
function saveUploadedImage($file, $folder, $prefix)
{
    if (!in_array($folder, ['users', 'books'], true)) {
        abort('Invalid upload folder.', 400);
    }
    if (!is_array($file) || !isset($file['tmp_name'], $file['error'], $file['size'])) {
        abort('Image upload failed.', 400);
    }
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
        abort('Image must be 2 MB or smaller.', 400);
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        abort('Image upload failed.', 400);
    }
    if (!is_uploaded_file($file['tmp_name'])) {
        abort('Invalid uploaded file.', 400);
    }
    if ($file['size'] <= 0 || $file['size'] > 2 * 1024 * 1024) {
        abort('Image must be 2 MB or smaller.', 400);
    }

    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    if (!isset($allowed[$mime])) {
        abort('Image must be a JPEG, PNG, or WebP file.', 400);
    }

    $info = @getimagesize($file['tmp_name']);
    if (!$info || ($info['mime'] ?? '') !== $mime) {
        abort('Invalid image file.', 400);
    }

    $safePrefix = preg_replace('/[^A-Za-z0-9_-]/', '', (string) $prefix);
    if ($safePrefix === '') {
        $safePrefix = 'img';
    }

    $fileName = $safePrefix . '_' . bin2hex(random_bytes(4)) . '.' . $allowed[$mime];
    $dir = realpath(__DIR__ . '/../../uploads/' . $folder);
    if ($dir === false) {
        abort('Upload directory missing.', 500);
    }

    if (!move_uploaded_file($file['tmp_name'], $dir . DIRECTORY_SEPARATOR . $fileName)) {
        abort('Could not save uploaded image.', 500);
    }

    return $folder . '/' . $fileName;
}

function deleteFileQuietly($relativePath)
{
    if (!is_string($relativePath) || $relativePath === '') {
        return;
    }
    if (strpos($relativePath, '..') !== false || strpos($relativePath, '\\') !== false || strpos($relativePath, "\0") !== false) {
        return;
    }

    $root = realpath(__DIR__ . '/../../uploads');
    if ($root === false) {
        return;
    }

    $full = realpath($root . DIRECTORY_SEPARATOR . ltrim($relativePath, '/'));
    if ($full === false || !is_file($full)) {
        return;
    }
    if (stripos($full, $root . DIRECTORY_SEPARATOR) !== 0) {
        return;
    }

    @unlink($full);
}

function bookCoverUrl($isbn)
{
    if (!is_string($isbn) || !preg_match('/\A[0-9]{13}\z/', $isbn)) {
        return null;
    }

    $dir = realpath(__DIR__ . '/../../uploads/books');
    if ($dir === false) {
        return null;
    }

    foreach (['jpg', 'jpeg', 'png', 'webp'] as $ext) {
        $file = $dir . DIRECTORY_SEPARATOR . $isbn . '.' . $ext;
        if (is_file($file)) {
            return '/uploads/books/' . $isbn . '.' . $ext . '?v=' . filemtime($file);
        }
    }

    return null;
}

function deleteBookCovers($isbn)
{
    if (!is_string($isbn) || !preg_match('/\A[0-9]{13}\z/', $isbn)) {
        return;
    }

    foreach (['jpg', 'jpeg', 'png', 'webp'] as $ext) {
        deleteFileQuietly('books/' . $isbn . '.' . $ext);
    }
}