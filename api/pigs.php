<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);

require '../includes/db_livestock.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $pigs = $pdo->query("
        SELECT p.*, 
               (SELECT weight_kg FROM weight_log WHERE animal_id = p.animal_id ORDER BY weighed_date DESC LIMIT 1) AS latest_weight
        FROM pig p ORDER BY p.tag_number ASC
    ")->fetchAll();
    echo json_encode($pigs);

} elseif ($method === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO pig (tag_number, breed, gender, date_of_birth, status) VALUES (?,?,?,?,?)");
    $stmt->execute([$d['tag_number'], $d['breed'] ?? null, $d['gender'], $d['date_of_birth'] ?? null, $d['status'] ?? 'Healthy']);
    echo json_encode(['id' => $pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE pig SET tag_number=?, breed=?, gender=?, date_of_birth=?, status=? WHERE animal_id=?");
    $stmt->execute([$d['tag_number'], $d['breed'] ?? null, $d['gender'], $d['date_of_birth'] ?? null, $d['status'], $d['animal_id']]);
    echo json_encode(['ok' => true]);

} elseif ($method === 'DELETE') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("DELETE FROM pig WHERE animal_id=?");
    $stmt->execute([$d['animal_id']]);
    echo json_encode(['ok' => true]);
}
