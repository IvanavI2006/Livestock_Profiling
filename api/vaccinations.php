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
        SELECT vr.*, p.tag_number, p.breed
        FROM vaccination_record vr
        JOIN pig p ON p.animal_id = vr.animal_id
        ORDER BY vr.date_administered DESC
    ")->fetchAll();
    $pigs = $pdo->query("SELECT animal_id, tag_number, breed FROM pig ORDER BY tag_number ASC")->fetchAll();
    echo json_encode(['records' => $records, 'pigs' => $pigs]);

} elseif ($method === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO vaccination_record (animal_id, vaccine_name, date_administered, dosage, next_due_date, batch_number, administered_by) VALUES (?,?,?,?,?,?,?)");
    $stmt->execute([$d['animal_id'], $d['vaccine_name'], $d['date_administered'], $d['dosage'] ?? null, $d['next_due_date'] ?? null, $d['batch_number'] ?? null, $d['administered_by'] ?? null]);
    echo json_encode(['id' => $pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE vaccination_record SET animal_id=?, vaccine_name=?, date_administered=?, dosage=?, next_due_date=?, batch_number=?, administered_by=? WHERE vaccination_id=?");
    $stmt->execute([$d['animal_id'], $d['vaccine_name'], $d['date_administered'], $d['dosage'] ?? null, $d['next_due_date'] ?? null, $d['batch_number'] ?? null, $d['administered_by'] ?? null, $d['vaccination_id']]);
    echo json_encode(['ok' => true]);

} elseif ($method === 'DELETE') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("DELETE FROM vaccination_record WHERE vaccination_id=?");
    $stmt->execute([$d['vaccination_id']]);
    echo json_encode(['ok' => true]);
}
