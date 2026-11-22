<?php
declare(strict_types=1);
require_once __DIR__ . '/session.php';

header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if (!in_array($method, ['GET', 'HEAD'], true)) {
    header('Allow: GET, HEAD');
    http_response_code(405);
    exit;
}

$request = $_SERVER['REQUEST_URI'] ?? '/';
$path = rawurldecode(parse_url($request, PHP_URL_PATH) ?: '/');
if (!str_starts_with($request, '/') || str_starts_with($request, '//')
    || !str_starts_with($path, '/') || str_starts_with($path, '//')
    || preg_match('/[\x00-\x1F\x7F\\\\]/', $path)
    || in_array('..', explode('/', $path), true)
    || str_starts_with($path, '/api/')) {
    http_response_code(404);
    exit;
}

startSiteSession();
$authorized = isSiteUser();
session_write_close();

if (!$authorized) {
    // RSC and prefetch responses must never contain another page's exported payload.
    $componentRequest = str_ends_with(strtolower($path), '.txt')
        || array_key_exists('_rsc', $_GET)
        || isset($_SERVER['HTTP_RSC'])
        || isset($_SERVER['HTTP_NEXT_ROUTER_PREFETCH'])
        || isset($_SERVER['HTTP_NEXT_ROUTER_SEGMENT_PREFETCH']);
    $document = !$componentRequest && (pathinfo($path, PATHINFO_EXTENSION) === ''
        || str_ends_with($path, '.html'));
    if ($document) {
        header('Location: /logowanie/?return=' . rawurlencode($request), true, 303);
    } else {
        header('Content-Type: text/plain; charset=utf-8');
        http_response_code(401);
        if ($method !== 'HEAD') echo 'Zaloguj się, aby otworzyć stronę.';
    }
    exit;
}

$root = realpath($_SERVER['DOCUMENT_ROOT']);
$file = realpath($root . '/' . ltrim($path, '/'));
if ($file !== false && is_dir($file)) $file = realpath($file . '/index.html');
$types = [
    'html' => 'text/html; charset=utf-8',
    'txt' => 'text/plain; charset=utf-8',
    'json' => 'application/json; charset=utf-8',
    'css' => 'text/css; charset=utf-8',
    'js' => 'text/javascript; charset=utf-8',
    'svg' => 'image/svg+xml',
    'png' => 'image/png',
    'jpg' => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'webp' => 'image/webp',
    'gif' => 'image/gif',
    'ico' => 'image/x-icon',
    'woff2' => 'font/woff2',
];
$type = $file === false ? null : ($types[strtolower(pathinfo($file, PATHINFO_EXTENSION))] ?? null);
if ($root === false || $file === false || !str_starts_with($file, $root . DIRECTORY_SEPARATOR)
    || !is_file($file) || $type === null) {
    http_response_code(404);
    exit;
}

header('Content-Type: ' . $type);
header('Content-Length: ' . filesize($file));
if ($method !== 'HEAD') readfile($file);
