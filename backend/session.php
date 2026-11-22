<?php
declare(strict_types=1);

function startSiteSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    session_name('razem_calendar');
    session_set_cookie_params([
        'path' => '/',
        'httponly' => true,
        'secure' => getenv('CALENDAR_LOCAL') !== '1',
        'samesite' => 'Strict',
    ]);
    session_start();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function isSiteUser(): bool {
    return in_array($_SESSION['user'] ?? null, [1, 2], true);
}
