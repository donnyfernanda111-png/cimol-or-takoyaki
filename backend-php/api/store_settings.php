<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $row = $pdo->query('SELECT * FROM store_settings WHERE id = 1')->fetch();
    $areas = $pdo->query('SELECT * FROM delivery_areas ORDER BY id ASC')->fetchAll();
    jsonResponse(['data' => $row, 'deliveryAreas' => $areas]);
}

if ($method === 'PUT' || $method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true) ?? [];
    $stmt = $pdo->prepare(
        'UPDATE store_settings
         SET store_name = :store_name,
             address = :address,
             open_time = :open_time,
             close_time = :close_time,
             open_mode = :open_mode,
             closed_message = :closed_message,
             allow_self_pickup = :allow_self_pickup,
             latitude = :latitude,
             longitude = :longitude,
             boundary_type = :boundary_type,
             delivery_radius_km = :delivery_radius_km,
             delivery_polygon_json = :delivery_polygon_json,
             shipping_fee_mode = :shipping_fee_mode,
             base_delivery_fee = :base_delivery_fee,
             fee_per_km = :fee_per_km,
             flat_delivery_fee = :flat_delivery_fee,
             free_delivery_enabled = :free_delivery_enabled,
             free_delivery_min_order = :free_delivery_min_order,
             payment_config_json = :payment_config_json
         WHERE id = 1'
    );
    $stmt->execute([
        ':store_name' => trim((string)($body['storeName'] ?? '')),
        ':address' => trim((string)($body['address'] ?? '')),
        ':open_time' => (string)($body['openTime'] ?? '10:00'),
        ':close_time' => (string)($body['closeTime'] ?? '21:30'),
        ':open_mode' => (string)($body['openMode'] ?? 'otomatis'),
        ':closed_message' => (string)($body['closedMessage'] ?? ''),
        ':allow_self_pickup' => !empty($body['allowSelfPickup']) ? 1 : 0,
        ':latitude' => (float)($body['latitude'] ?? 0),
        ':longitude' => (float)($body['longitude'] ?? 0),
        ':boundary_type' => ($body['boundaryType'] ?? 'radius') === 'polygon' ? 'polygon' : 'radius',
        ':delivery_radius_km' => (float)($body['deliveryRadiusKm'] ?? 4.5),
        ':delivery_polygon_json' => json_encode($body['deliveryPolygon'] ?? []),
        ':shipping_fee_mode' => (string)($body['shippingFeeMode'] ?? 'per_km'),
        ':base_delivery_fee' => (float)($body['baseDeliveryFee'] ?? 4000),
        ':fee_per_km' => (float)($body['feePerKm'] ?? 2000),
        ':flat_delivery_fee' => (float)($body['flatDeliveryFee'] ?? 5000),
        ':free_delivery_enabled' => !empty($body['freeDeliveryEnabled']) ? 1 : 0,
        ':free_delivery_min_order' => (float)($body['freeDeliveryMinOrder'] ?? 50000),
        ':payment_config_json' => json_encode($body['paymentConfig'] ?? []),
    ]);
    jsonResponse(['message' => 'Pengaturan lokasi, operasional, ongkir & pembayaran diperbarui']);
}

jsonResponse(['error' => 'Method tidak didukung'], 405);
