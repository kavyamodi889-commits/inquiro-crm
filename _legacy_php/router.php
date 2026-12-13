<?php
/**
 * PHP Built-in Development Server Router
 * Handles URL routing for the Inquiro project
 * Usage: php -S localhost:8080 router.php
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve real static files directly (CSS, JS, images, fonts)
if ($uri !== '/' && file_exists(__DIR__ . $uri) && !is_dir(__DIR__ . $uri)) {
    return false;
}

// Map clean URLs to PHP files
$routes = [
    '/'         => '/index.php',
    '/admin'    => '/admin/dashboard.php',
    '/admin/'   => '/admin/dashboard.php',
];

if (isset($routes[$uri])) {
    $_SERVER['SCRIPT_NAME'] = $routes[$uri];
    require __DIR__ . $routes[$uri];
    return true;
}

// Default: let PHP serve the file if it exists
if (file_exists(__DIR__ . $uri . '.php')) {
    require __DIR__ . $uri . '.php';
    return true;
}

if (file_exists(__DIR__ . $uri . '/index.php')) {
    require __DIR__ . $uri . '/index.php';
    return true;
}

// Let PHP handle it normally
return false;

