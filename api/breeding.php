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
        SELECT br.*, 
               p.tag_number AS dam_tag, 
               s.tag_number AS sire_tag
        FROM breeding_record br
        JOIN pig p ON p.animal_id = br.animal_id
        LEFT JOIN pig s ON s.animal_id = br.sire_id
        ORDER BY br.mating_date DESC
    ")->fetchAll();
    $pigs = $pdo->query("SELECT animal_id, tag_number, gender FROM pig ORDER BY tag_number ASC")->fetchAll();
    echo json_encode(['records' => $records, 'pigs' => $pigs]);

} elseif ($method === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO breeding_record (animal_id, sire_id, mating_date, expected_farrowing_date, actual_farrowing_date, total_piglets_born, piglets_alive, piglets_weaned, notes) VALUES (?,?,?,?,?,?,?,?,?)");
    $stmt->execute([$d['animal_id'], $d['sire_id'] ?? null, $d['mating_date'], $d['expected_farrowing_date'] ?? null, $d['actual_farrowing_date'] ?? null, $d['total_piglets_born'] ?? 0, $d['piglets_alive'] ?? 0, $d['piglets_weaned'] ?? 0, $d['notes'] ?? null]);
    echo json_encode(['id' => $pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE breeding_record SET animal_id=?, sire_id=?, mating_date=?, expected_farrowing_date=?, actual_farrowing_date=?, total_piglets_born=?, piglets_alive=?, piglets_weaned=?, notes=? WHERE breeding_id=?");
    $stmt->execute([$d['animal_id'], $d['sire_id'] ?? null, $d['mating_date'], $d['expected_farrowing_date'] ?? null, $d['actual_farrowing_date'] ?? null, $d['total_piglets_born'] ?? 0, $d['piglets_alive'] ?? 0, $d['piglets_weaned'] ?? 0, $d['notes'] ?? null, $d['breeding_id']]);
    echo json_encode(['ok' => true]);

} elseif ($method === 'DELETE') {
    $d = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("DELETE FROM breeding_record WHERE breeding_id=?");
    $stmt->execute([$d['breeding_id']]);
    echo json_encode(['ok' => true]);
}
