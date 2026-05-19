<?php
require 'includes/db_livestock.php';

$total       = $pdo->query("SELECT COUNT(*) FROM pig")->fetchColumn();
$healthy     = $pdo->query("SELECT COUNT(*) FROM pig WHERE status='Healthy'")->fetchColumn();
$sick        = $pdo->query("SELECT COUNT(*) FROM pig WHERE status IN ('Sick','Quarantined')")->fetchColumn();
$upcoming    = $pdo->query("SELECT COUNT(*) FROM vaccination_record WHERE next_due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)")->fetchColumn();
$overdue     = $pdo->query("SELECT COUNT(*) FROM vaccination_record WHERE next_due_date < CURDATE()")->fetchColumn();

$vaccinations = $pdo->query("
  SELECT v.*, p.tag_number, p.name
  FROM vaccination_record v
  JOIN pig p ON p.animal_id = v.animal_id
  WHERE v.next_due_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
  ORDER BY v.next_due_date ASC
  LIMIT 5
")->fetchAll();

require 'includes/header.php';
?>

<div class="stats-grid">
  <div class="stat-card">
    <div class="stat-label"><i class="ti ti-pig"></i> Total Pigs</div>
    <div class="stat-value"><?= $total ?></div>
    <div class="stat-sub">All statuses</div>
  </div>
  <div class="stat-card">
    <div class="stat-label"><i class="ti ti-circle-check"></i> Healthy</div>
    <div class="stat-value c-green"><?= $healthy ?></div>
    <div class="stat-sub"><?= $total > 0 ? round($healthy / $total * 100) : 0 ?>% of herd</div>
  </div>
  <div class="stat-card">
    <div class="stat-label"><i class="ti ti-alert-circle"></i> Sick / Quarantined</div>
    <div class="stat-value c-red"><?= $sick ?></div>
    <div class="stat-sub">Needs attention</div>
  </div>
  <div class="stat-card">
    <div class="stat-label"><i class="ti ti-vaccine"></i> Upcoming Vaccines</div>
    <div class="stat-value c-blue"><?= $upcoming ?></div>
    <div class="stat-sub"><?= $overdue ?> overdue</div>
  </div>
</div>

<div class="bottom-grid">
  <div class="panel">
    <div class="panel-title"><i class="ti ti-calendar-due"></i> Upcoming Vaccinations</div>
    <?php if (empty($vaccinations)): ?>
      <div class="empty">No upcoming vaccinations</div>
    <?php else: ?>
      <?php foreach ($vaccinations as $v):
        $days = (new DateTime())->diff(new DateTime($v['next_due_date']))->days;
        $past = strtotime($v['next_due_date']) < strtotime('today');
        $badge = $past ? 'badge-due' : ($days <= 7 ? 'badge-soon' : 'badge-ok');
        $label = $past ? 'Overdue' : ($days === 0 ? 'Today' : "In $days days");
        $name  = $v['name'] ? $v['name'] : $v['tag_number'];
      ?>
      <div class="vacc-item">
        <div>
          <div class="vacc-pig"><?= htmlspecialchars($v['tag_number']) ?> — <?= htmlspecialchars($name) ?></div>
          <div class="vacc-sub"><?= htmlspecialchars($v['vaccine_name']) ?></div>
        </div>
        <span class="badge <?= $badge ?>"><?= $label ?></span>
      </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>

  <div class="panel">
    <div class="panel-title"><i class="ti ti-chart-bar"></i> Herd Status</div>
    <?php
    $statuses = $pdo->query("SELECT status, COUNT(*) as count FROM pig GROUP BY status")->fetchAll();
    if (empty($statuses)):
    ?>
      <div class="empty">No pig data yet</div>
    <?php else: ?>
      <?php
      $colors = ['Healthy'=>'d-green','Sick'=>'d-red','Quarantined'=>'d-amber','Sold'=>'d-blue','Deceased'=>'d-red'];
      foreach ($statuses as $s):
        $pct = $total > 0 ? round($s['count'] / $total * 100) : 0;
      ?>
      <div class="activity-item">
        <div class="dot <?= $colors[$s['status']] ?? 'd-blue' ?>"></div>
        <div class="activity-text"><?= $s['status'] ?></div>
        <div style="font-size:12px;font-weight:500;"><?= $s['count'] ?> <span style="color:var(--text3);font-weight:400;">(<?= $pct ?>%)</span></div>
      </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>
</div>

<?php require 'includes/footer.php'; ?>
