<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM products ORDER BY id DESC');
    jsonResponse(['data' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true) ?? [];
    $stmt = $pdo->prepare(
        'INSERT INTO products (category_id, name, slug, description, price, unit_label, stock, is_available, is_featured)
         VALUES (:category_id, :name, :slug, :description, :price, :unit_label, :stock, :is_available, :is_featured)'
    );
    $stmt->execute([
        ':category_id' => (int)($body['categoryId'] ?? 1),
        ':name' => trim((string)($body['name'] ?? '')),
        ':slug' => trim((string)($body['slug'] ?? uniqid('prod-'))),
        ':description' => trim((string)($body['description'] ?? '')),
        ':price' => (float)($body['price'] ?? 0),
        ':unit_label' => trim((string)($body['unitLabel'] ?? '1 Porsi')),
        ':stock' => (int)($body['stock'] ?? 0),
        ':is_available' => !empty($body['isAvailable']) ? 1 : 0,
        ':is_featured' => !empty($body['isFeatured']) ? 1 : 0,
    ]);
    jsonResponse(['id' => $pdo->lastInsertId(), 'message' => 'Produk berhasil disimpan'], 201);
}

jsonResponse(['error' => 'Method tidak didukung'], 405);
