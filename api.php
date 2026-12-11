<?php
require_once __DIR__ . '/auth.php';
header('Content-Type: application/json');

function fail(string $msg = 'Invalid request', int $code = 400): never {
    http_response_code($code);
    exit(json_encode(['error' => $msg]));
}

// JSON only, so another website cannot post forms here
function input(): array {
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) fail();
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : fail();
}

function required(array $data, string ...$names): array {
    return array_map(function ($n) use ($data) {
        $v = trim(is_scalar($data[$n] ?? null) ? (string) $data[$n] : '');
        return $v === '' ? fail('Please fill in every field.') : mb_substr($v, 0, $n === 'body' || $n === 'address' ? 2000 : 150);
    }, $names);
}
