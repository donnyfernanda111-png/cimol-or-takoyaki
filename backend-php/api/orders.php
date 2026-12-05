<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC');
    jsonResponse(['data' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true) ?? [];
    $settings = $pdo->query('SELECT * FROM store_settings WHERE id = 1')->fetch();
    if (!$settings) {
        jsonResponse(['error' => 'Pengaturan koordinat outlet belum diatur oleh admin.'], 422);
    }

    if ($settings['open_mode'] === 'tutup') {
        jsonResponse([
            'error' => 'Outlet sedang tutup operasional: ' . ($settings['closed_message'] ?? ''),
        ], 422);
    }

    $deliveryType = ($body['deliveryType'] ?? 'kurir') === 'ambil_outlet' ? 'ambil_outlet' : 'kurir';
    $custLat = (float)($body['latitude'] ?? 0);
    $custLng = (float)($body['longitude'] ?? 0);
    $distanceKm = haversineDistanceKm(
        (float)$settings['latitude'],
        (float)$settings['longitude'],
        $custLat,
        $custLng
    );

    $isWithinZone = ($deliveryType === 'ambil_outlet');
    if (!$isWithinZone) {
        if ($settings['boundary_type'] === 'radius') {
            $isWithinZone = $distanceKm <= (float)$settings['delivery_radius_km'];
        } else {
            $polygon = json_decode((string)$settings['delivery_polygon_json'], true) ?: [];
            $isWithinZone = isPointInPolygon($custLat, $custLng, $polygon);
        }
    }

    if (!$isWithinZone) {
        jsonResponse([
            'error' => 'Pesanan ditolak: koordinat pengiriman berada di luar wilayah layanan UMKM.',
            'distance_km' => $distanceKm,
        ], 422);
    }

    $orderId = 'ORD-' . date('Ymd-His');
    $stmt = $pdo->prepare(
        'INSERT INTO orders (id, user_id, customer_name, customer_phone, address, area_name, latitude, longitude, distance_km, is_within_zone, delivery_type, subtotal, delivery_fee, total, payment_method, payment_channel_detail, status, notes)
         VALUES (:id, :user_id, :customer_name, :customer_phone, :address, :area_name, :latitude, :longitude, :distance_km, 1, :delivery_type, :subtotal, :delivery_fee, :total, :payment_method, :payment_channel_detail, :status, :notes)'
    );
    $stmt->execute([
        ':id' => $orderId,
        ':user_id' => $body['customerId'] ?? null,
        ':customer_name' => trim((string)($body['customerName'] ?? '')),
        ':customer_phone' => trim((string)($body['customerPhone'] ?? '')),
        ':address' => trim((string)($body['address'] ?? '')),
        ':area_name' => trim((string)($body['areaName'] ?? '')),
        ':latitude' => $custLat,
        ':longitude' => $custLng,
        ':distance_km' => $distanceKm,
        ':delivery_type' => $deliveryType,
        ':subtotal' => (float)($body['subtotal'] ?? 0),
        ':delivery_fee' => (float)($body['deliveryFee'] ?? 0),
        ':total' => (float)($body['total'] ?? 0),
        ':payment_method' => (string)($body['paymentMethod'] ?? 'COD'),
        ':payment_channel_detail' => (string)($body['paymentChannelDetail'] ?? ''),
        ':status' => 'menunggu',
        ':notes' => $body['notes'] ?? null,
    ]);

    jsonResponse(['id' => $orderId, 'distance_km' => $distanceKm, 'message' => 'Pesanan berhasil dibuat'], 201);
}

jsonResponse(['error' => 'Method tidak didukung'], 405);
