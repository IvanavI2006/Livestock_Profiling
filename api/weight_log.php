<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);

require '../includes/db_livestock.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $records = $pdo->query("
        SELECT wl.*, p.tag_number, p.breed
        FROM weight_log wl
        JOIN pig p ON p.animal_id = wl.animal_id
        ORDER BY wl.weighed_date DESC
    ")->fetchAll();
    $pigs = $pdo->query("SELECT animal_id, tag_number, breed FROM pig ORDER BY tag_number ASC")->fetchAll();
    echo json_encode(['records' => $records, 'pigs' => $pigs]);

} elseif ($method === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO weight_log (animal_id, weighed_date, weight_kg, notes) VALUES (?,?,?,?)");
    $stmt->execute([$d['animal_id'], $d['weighed_date'], $d['weight_kg'], $d['notes'] ?? null]);
    echo json_encode(['id' => $pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE weight_log SET animal_id=?, weighed_date=?, weight_kg=?, notes=? WHERE log_id=?");
    $stmt->execute([$d['animal_id'], $d['weighed_date'], $d['weight_kg'], $d['notes'] ?? null, $d['log_id']]);
    echo json_encode(['ok' => true]);

} elseif ($method === 'DELETE') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("DELETE FROM weight_log WHERE log_id=?");
    $stmt->execute([$d['log_id']]);
    echo json_encode(['ok' => true]);
}
