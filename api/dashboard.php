<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);

require '../includes/db_livestock.php';

$total    = $pdo->query("SELECT COUNT(*) FROM pig")->fetchColumn();
$healthy  = $pdo->query("SELECT COUNT(*) FROM pig WHERE status='Healthy'")->fetchColumn();
$sick     = $pdo->query("SELECT COUNT(*) FROM pig WHERE status IN ('Sick','Quarantined')")->fetchColumn();
$upcoming = $pdo->query("SELECT COUNT(*) FROM vaccination_record WHERE next_due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)")->fetchColumn();
$overdue  = $pdo->query("SELECT COUNT(*) FROM vaccination_record WHERE next_due_date < CURDATE()")->fetchColumn();

$vaccinations = $pdo->query("
    SELECT v.vaccination_id, v.vaccine_name, v.next_due_date, p.tag_number
    FROM vaccination_record v
    JOIN pig p ON p.animal_id = v.animal_id
    WHERE v.next_due_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
    ORDER BY v.next_due_date ASC
    LIMIT 5
")->fetchAll();

$statuses = $pdo->query("SELECT status, COUNT(*) as count FROM pig GROUP BY status")->fetchAll();

echo json_encode([
    'stats' => [
        'total'    => (int)$total,
        'healthy'  => (int)$healthy,
        'sick'     => (int)$sick,
        'upcoming' => (int)$upcoming,
        'overdue'  => (int)$overdue,
    ],
    'vaccinations' => $vaccinations,
    'statuses'     => $statuses,
]);
