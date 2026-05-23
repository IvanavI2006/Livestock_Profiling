<?php
require '../includes/db_livestock.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $action = $_POST['action'] ?? '';

    // ADD
    if ($action === 'add') {

        $stmt = $pdo->prepare("
            INSERT INTO health_record
            (animal_id, visit_date, veterinarian, observation, diagnosis)
            VALUES (?, ?, ?, ?, ?)
        ");

        $stmt->execute([
            $_POST['animal_id'],
            $_POST['visit_date'],
            $_POST['veterinarian'],
            $_POST['observation'],
            $_POST['diagnosis']
        ]);
    }

    // EDIT
    if ($action === 'edit') {

        $stmt = $pdo->prepare("
            UPDATE health_record
            SET animal_id=?, visit_date=?, veterinarian=?, observation=?, diagnosis=?
            WHERE record_id=?
        ");

        $stmt->execute([
            $_POST['animal_id'],
            $_POST['visit_date'],
            $_POST['veterinarian'],
            $_POST['observation'],
            $_POST['diagnosis'],
            $_POST['record_id']
        ]);
    }

    // DELETE
    if ($action === 'delete') {

        $stmt = $pdo->prepare("
            DELETE FROM health_record
            WHERE record_id=?
        ");

        $stmt->execute([$_POST['record_id']]);
    }

    header('Location: health.php');
    exit;
}

// GET HEALTH RECORDS
$records = $pdo->query("
    SELECT
        hr.*,
        p.tag_number,
        p.breed,
        p.gender,
        p.status
    FROM health_record hr
    JOIN pig p ON p.animal_id = hr.animal_id
    ORDER BY hr.visit_date DESC
")->fetchAll();

// GET PIGS
$pigs = $pdo->query("
    SELECT *
    FROM pig
    ORDER BY tag_number ASC
")->fetchAll();

require '../includes/header.php';
?>

<div class="page-header">

    <h2 class="page-title">
        Health Records
    </h2>

    <button class="btn-primary" onclick="openModal('addModal')">
        <i class="ti ti-plus"></i>
        Add Record
    </button>

</div>

<div class="table-wrapper">

    <table class="data-table">

        <thead>
            <tr>
                <th>Tag No</th>
                <th>Breed</th>
                <th>Visit Date</th>
                <th>Veterinarian</th>
                <th>Observation</th>
                <th>Diagnosis</th>
                <th>Actions</th>
            </tr>
        </thead>

        <tbody>

        <?php if (empty($records)): ?>

            <tr>
                <td colspan="7" class="empty">
                    No health records found.
                </td>
            </tr>

        <?php else: ?>

            <?php foreach ($records as $r): ?>

            <tr>

                <td>
                    <?= htmlspecialchars($r['tag_number']) ?>
                </td>

                <td>
                    <?= htmlspecialchars($r['breed'] ?? '—') ?>
                </td>

                <td>
                    <?= date('M d, Y', strtotime($r['visit_date'])) ?>
                </td>

                <td>
                    <?= htmlspecialchars($r['veterinarian'] ?: '—') ?>
                </td>

                <td>
                    <?= htmlspecialchars($r['observation'] ?: '—') ?>
                </td>

                <td>
                    <?= htmlspecialchars($r['diagnosis'] ?: '—') ?>
                </td>

                <td class="actions">

                    <button
                        class="btn-icon"
                        onclick='openEdit(<?= json_encode($r, JSON_HEX_APOS | JSON_HEX_QUOT) ?>)'
                    >
                        <i class="ti ti-pencil"></i>
                    </button>

                    <button
                        class="btn-icon btn-danger"
                        onclick="openDelete(<?= $r['record_id'] ?>, '<?= htmlspecialchars($r['tag_number']) ?>')"
                    >
                        <i class="ti ti-trash"></i>
                    </button>

                </td>

            </tr>

            <?php endforeach; ?>

        <?php endif; ?>

        </tbody>

    </table>

</div>

<!-- ADD MODAL -->
<div class="modal-overlay" id="addModal">

    <div class="modal">

        <div class="modal-header">

            <h3>Add Health Record</h3>

            <button class="modal-close" onclick="closeModal('addModal')">
                <i class="ti ti-x"></i>
            </button>

        </div>

        <form method="POST">

            <input type="hidden" name="action" value="add">

            <div class="form-grid">

                <div class="form-group">

                    <label>Pig *</label>

                    <select name="animal_id" required>

                        <option value="">Select Pig</option>

                        <?php foreach ($pigs as $p): ?>

                        <option value="<?= $p['animal_id'] ?>">

                            <?= htmlspecialchars($p['tag_number']) ?>
                            -
                            <?= htmlspecialchars($p['breed'] ?? 'Unknown Breed') ?>

                        </option>

                        <?php endforeach; ?>

                    </select>

                </div>

                <div class="form-group">

                    <label>Visit Date *</label>

                    <input type="date" name="visit_date" required>

                </div>

                <div class="form-group">

                    <label>Veterinarian</label>

                    <input type="text" name="veterinarian">

                </div>

                <div class="form-group">

                    <label>Diagnosis</label>

                    <input type="text" name="diagnosis">

                </div>

                <div class="form-group" style="grid-column:1 / -1;">

                    <label>Observation</label>

                    <input type="text" name="observation">

                </div>

            </div>

            <div class="modal-footer">

                <button
                    type="button"
                    class="btn-secondary"
                    onclick="closeModal('addModal')"
                >
                    Cancel
                </button>

                <button type="submit" class="btn-primary">
                    Add Record
                </button>

            </div>

        </form>

    </div>

</div>

<!-- EDIT MODAL -->
<div class="modal-overlay" id="editModal">

    <div class="modal">

        <div class="modal-header">

            <h3>Edit Health Record</h3>

            <button class="modal-close" onclick="closeModal('editModal')">
                <i class="ti ti-x"></i>
            </button>

        </div>

        <form method="POST">

            <input type="hidden" name="action" value="edit">

            <input
                type="hidden"
                name="record_id"
                id="edit_record_id"
            >

            <div class="form-grid">

                <div class="form-group">

                    <label>Pig *</label>

                    <select
                        name="animal_id"
                        id="edit_animal_id"
                        required
                    >

                        <?php foreach ($pigs as $p): ?>

                        <option value="<?= $p['animal_id'] ?>">

                            <?= htmlspecialchars($p['tag_number']) ?>
                            -
                            <?= htmlspecialchars($p['breed'] ?? 'Unknown Breed') ?>

                        </option>

                        <?php endforeach; ?>

                    </select>

                </div>

                <div class="form-group">

                    <label>Visit Date *</label>

                    <input
                        type="date"
                        name="visit_date"
                        id="edit_visit_date"
                        required
                    >

                </div>

                <div class="form-group">

                    <label>Veterinarian</label>

                    <input
                        type="text"
                        name="veterinarian"
                        id="edit_veterinarian"
                    >

                </div>

                <div class="form-group">

                    <label>Diagnosis</label>

                    <input
                        type="text"
                        name="diagnosis"
                        id="edit_diagnosis"
                    >

                </div>

                <div class="form-group" style="grid-column:1 / -1;">

                    <label>Observation</label>

                    <input
                        type="text"
                        name="observation"
                        id="edit_observation"
                    >

                </div>

            </div>

            <div class="modal-footer">

                <button
                    type="button"
                    class="btn-secondary"
                    onclick="closeModal('editModal')"
                >
                    Cancel
                </button>

                <button type="submit" class="btn-primary">
                    Save Changes
                </button>

            </div>

        </form>

    </div>

</div>

<!-- DELETE MODAL -->
<div class="modal-overlay" id="deleteModal">

    <div class="modal modal-sm">

        <div class="modal-header">

            <h3>Delete Record</h3>

            <button class="modal-close" onclick="closeModal('deleteModal')">
                <i class="ti ti-x"></i>
            </button>

        </div>

        <p style="font-size:13px;color:var(--text2);margin-bottom:16px;">

            Are you sure you want to delete the health record for pig
            <strong id="delete_tag"></strong>?

        </p>

        <form method="POST">

            <input type="hidden" name="action" value="delete">

            <input
                type="hidden"
                name="record_id"
                id="delete_record_id"
            >

            <div class="modal-footer">

                <button
                    type="button"
                    class="btn-secondary"
                    onclick="closeModal('deleteModal')"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    class="btn-danger-solid"
                >
                    Delete
                </button>

            </div>

        </form>

    </div>

</div>

<script>

function openModal(id) {

    document.getElementById(id).classList.add('active');

}

function closeModal(id) {

    document.getElementById(id).classList.remove('active');

}

function openEdit(record) {

    document.getElementById('edit_record_id').value = record.record_id;
    document.getElementById('edit_animal_id').value = record.animal_id;
    document.getElementById('edit_visit_date').value = record.visit_date;
    document.getElementById('edit_veterinarian').value = record.veterinarian ?? '';
    document.getElementById('edit_observation').value = record.observation ?? '';
    document.getElementById('edit_diagnosis').value = record.diagnosis ?? '';

    openModal('editModal');

}

function openDelete(id, tag) {

    document.getElementById('delete_record_id').value = id;
    document.getElementById('delete_tag').textContent = tag;

    openModal('deleteModal');

}

document.querySelectorAll('.modal-overlay').forEach(el => {

    el.addEventListener('click', function(e) {

        if (e.target === this) {

            this.classList.remove('active');

        }

    });

});

</script>

<?php require '../includes/footer.php'; ?>