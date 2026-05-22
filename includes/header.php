<?php
$page = basename($_SERVER['PHP_SELF'], '.php');
$base = (strpos($_SERVER['PHP_SELF'], '/pages/') !== false) ? '../' : '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pig Profiling</title>
  <link rel="icon" type="image/png" href="<?= $base ?>assets/images/logo.jpg">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/tabler-icons.min.css">
  <link rel="stylesheet" href="<?= $base ?>assets/css/style.css">
</head>
<body>
<div class="app">
  <aside class="sidebar">
    <div class="sidebar-logo">
        <img src="<?= $base ?>assets/images/logo.jpg" class="logo-icon" style="object-fit:cover;">      <div>
        <div class="logo-text">Pig Profiling</div>
        <div class="logo-sub">Farm Management</div>
      </div>
    </div>
    <nav class="nav">
      <a href="<?= $base ?>index.php" class="nav-item <?= $page==='index'?'active':'' ?>"><i class="ti ti-layout-dashboard"></i> Dashboard</a>
      <div class="nav-section">Livestock</div>
      <a href="<?= $base ?>pages/pigs.php" class="nav-item <?= $page==='pigs'?'active':'' ?>"><i class="ti ti-pig"></i> Pigs</a>
      <div class="nav-section">Records</div>
      <a href="<?= $base ?>pages/health.php" class="nav-item nav-sub <?= $page==='health'?'active':'' ?>"><i class="ti ti-stethoscope"></i> Health</a>
      <a href="<?= $base ?>pages/vaccinations.php" class="nav-item nav-sub <?= $page==='vaccinations'?'active':'' ?>"><i class="ti ti-vaccine"></i> Vaccinations</a>
      <a href="<?= $base ?>pages/breeding.php" class="nav-item nav-sub <?= $page==='breeding'?'active':'' ?>"><i class="ti ti-heart"></i> Breeding</a>
      <a href="<?= $base ?>pages/weight_log.php" class="nav-item nav-sub <?= $page==='weight_log'?'active':'' ?>"><i class="ti ti-scale"></i> Weight Log</a>
    </nav>
  </aside>
  <div class="main">
    <div class="topbar">
      <div class="welcome">Welcome back, <span class="accent">Admin!</span></div>
      <div class="datetime" id="dt"></div>
    </div>
    <div class="content">
