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
        SELECT hr.*, p.tag_number, p.breed, p.gender, p.status AS pig_status
        FROM health_record hr
        JOIN pig p ON p.animal_id = hr.animal_id
        ORDER BY hr.visit_date DESC
    ")->fetchAll();
    $pigs = $pdo->query("SELECT animal_id, tag_number, breed FROM pig ORDER BY tag_number ASC")->fetchAll();
    echo json_encode(['records' => $records, 'pigs' => $pigs]);

} elseif ($method === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO health_record (animal_id, visit_date, veterinarian, observation, diagnosis) VALUES (?,?,?,?,?)");
    $stmt->execute([$d['animal_id'], $d['visit_date'], $d['veterinarian'] ?? null, $d['observation'] ?? null, $d['diagnosis'] ?? null]);
    echo json_encode(['id' => $pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE health_record SET animal_id=?, visit_date=?, veterinarian=?, observation=?, diagnosis=? WHERE record_id=?");
    $stmt->execute([$d['animal_id'], $d['visit_date'], $d['veterinarian'] ?? null, $d['observation'] ?? null, $d['diagnosis'] ?? null, $d['record_id']]);
    echo json_encode(['ok' => true]);

} elseif ($method === 'DELETE') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("DELETE FROM health_record WHERE record_id=?");
    $stmt->execute([$d['record_id']]);
    echo json_encode(['ok' => true]);
}
