<?php
require '../includes/db_livestock.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'add') {
        $stmt = $pdo->prepare("INSERT INTO pig (tag_number, name, breed, gender, date_of_birth, status) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$_POST['tag_number'], $_POST['name'], $_POST['breed'], $_POST['gender'], $_POST['date_of_birth'], $_POST['status']]);
    }

    if ($action === 'edit') {
        $stmt = $pdo->prepare("UPDATE pig SET tag_number=?, name=?, breed=?, gender=?, date_of_birth=?, status=? WHERE animal_id=?");
        $stmt->execute([$_POST['tag_number'], $_POST['name'], $_POST['breed'], $_POST['gender'], $_POST['date_of_birth'], $_POST['status'], $_POST['animal_id']]);
    }

    if ($action === 'delete') {
        $stmt = $pdo->prepare("DELETE FROM pig WHERE animal_id=?");
        $stmt->execute([$_POST['animal_id']]);
    }

    header('Location: pigs.php');
    exit;
}

$pigs = $pdo->query("
    SELECT p.*,
           (SELECT weight_kg FROM weight_log WHERE animal_id = p.animal_id ORDER BY weighed_date DESC LIMIT 1) AS latest_weight
    FROM pig p
    ORDER BY p.tag_number ASC
")->fetchAll();

require '../includes/header.php';
?>

<div class="page-header">
    <h2 class="page-title">Pigs</h2>
    <button class="btn-primary" onclick="openModal('addModal')"><i class="ti ti-plus"></i> Add Pig</button>
</div>

<div class="table-wrapper">
    <table class="data-table">
        <thead>
            <tr>
                <th>Tag No</th>
                <th>Name</th>
                <th>Breed</th>
                <th>Gender</th>
                <th>Date of Birth</th>
                <th>Latest Weight</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
        <?php if (empty($pigs)): ?>
            <tr><td colspan="8" class="empty">No pigs recorded yet.</td></tr>
        <?php else: ?>
            <?php foreach ($pigs as $p): ?>
            <tr>
                <td><?= htmlspecialchars($p['tag_number']) ?></td>
                <td><?= htmlspecialchars($p['name'] ?? '—') ?></td>
                <td><?= htmlspecialchars($p['breed'] ?? '—') ?></td>
                <td><?= htmlspecialchars($p['gender']) ?></td>
                <td><?= $p['date_of_birth'] ? date('M d, Y', strtotime($p['date_of_birth'])) : '—' ?></td>
                <td><?= $p['latest_weight'] ? $p['latest_weight'] . ' kg' : '—' ?></td>
                <td><span class="status-badge status-<?= strtolower($p['status']) ?>"><?= $p['status'] ?></span></td>
                <td class="actions">
                    <button class="btn-icon" title="Edit" onclick="openEdit(<?= htmlspecialchars(json_encode($p)) ?>)"><i class="ti ti-pencil"></i></button>
                    <button class="btn-icon btn-danger" title="Delete" onclick="openDelete(<?= $p['animal_id'] ?>, '<?= htmlspecialchars($p['tag_number']) ?>')"><i class="ti ti-trash"></i></button>
                </td>
            </tr>
            <?php endforeach; ?>
        <?php endif; ?>
        </tbody>
    </table>
</div>

<!-- Add Modal -->
<div class="modal-overlay" id="addModal">
    <div class="modal">
        <div class="modal-header">
            <h3>Add New Pig</h3>
            <button class="modal-close" onclick="closeModal('addModal')"><i class="ti ti-x"></i></button>
        </div>
        <form method="POST">
            <input type="hidden" name="action" value="add">
            <div class="form-grid">
                <div class="form-group">
                    <label>Tag Number *</label>
                    <input type="text" name="tag_number" required>
                </div>
                <div class="form-group">
                    <label>Name</label>
                    <input type="text" name="name">
                </div>
                <div class="form-group">
                    <label>Breed</label>
                    <input type="text" name="breed">
                </div>
                <div class="form-group">
                    <label>Gender *</label>
                    <select name="gender" required>
                        <option value="">Select gender</option>
                        <option>Boar</option>
                        <option>Sow</option>
                        <option>Gilt</option>
                        <option>Barrow</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Date of Birth</label>
                    <input type="date" name="date_of_birth">
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select name="status">
                        <option value="Healthy">Healthy</option>
                        <option value="Sick">Sick</option>
                        <option value="Quarantined">Quarantined</option>
                        <option value="Sold">Sold</option>
                        <option value="Deceased">Deceased</option>
                    </select>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" onclick="closeModal('addModal')">Cancel</button>
                <button type="submit" class="btn-primary">Add Pig</button>
            </div>
        </form>
    </div>
</div>

<!-- Edit Modal -->
<div class="modal-overlay" id="editModal">
    <div class="modal">
        <div class="modal-header">
            <h3>Edit Pig</h3>
            <button class="modal-close" onclick="closeModal('editModal')"><i class="ti ti-x"></i></button>
        </div>
        <form method="POST">
            <input type="hidden" name="action" value="edit">
            <input type="hidden" name="animal_id" id="edit_animal_id">
            <div class="form-grid">
                <div class="form-group">
                    <label>Tag Number *</label>
                    <input type="text" name="tag_number" id="edit_tag_number" required>
                </div>
                <div class="form-group">
                    <label>Name</label>
                    <input type="text" name="name" id="edit_name">
                </div>
                <div class="form-group">
                    <label>Breed</label>
                    <input type="text" name="breed" id="edit_breed">
                </div>
                <div class="form-group">
                    <label>Gender *</label>
                    <select name="gender" id="edit_gender" required>
                        <option>Boar</option>
                        <option>Sow</option>
                        <option>Gilt</option>
                        <option>Barrow</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Date of Birth</label>
                    <input type="date" name="date_of_birth" id="edit_dob">
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select name="status" id="edit_status">
                        <option value="Healthy">Healthy</option>
                        <option value="Sick">Sick</option>
                        <option value="Quarantined">Quarantined</option>
                        <option value="Sold">Sold</option>
                        <option value="Deceased">Deceased</option>
                    </select>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" onclick="closeModal('editModal')">Cancel</button>
                <button type="submit" class="btn-primary">Save Changes</button>
            </div>
        </form>
    </div>
</div>

<!-- Delete Modal -->
<div class="modal-overlay" id="deleteModal">
    <div class="modal modal-sm">
        <div class="modal-header">
            <h3>Delete Pig</h3>
            <button class="modal-close" onclick="closeModal('deleteModal')"><i class="ti ti-x"></i></button>
        </div>
        <p style="font-size:13px;color:var(--text2);margin-bottom:16px;">Are you sure you want to delete pig <strong id="delete_tag"></strong>? This will also delete all related records.</p>
        <form method="POST">
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="animal_id" id="delete_animal_id">
            <div class="modal-footer">
                <button type="button" class="btn-secondary" onclick="closeModal('deleteModal')">Cancel</button>
                <button type="submit" class="btn-danger-solid">Delete</button>
            </div>
        </form>
    </div>
</div>

<script>
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

function openEdit(pig) {
    document.getElementById('edit_animal_id').value  = pig.animal_id;
    document.getElementById('edit_tag_number').value = pig.tag_number;
    document.getElementById('edit_name').value       = pig.name ?? '';
    document.getElementById('edit_breed').value      = pig.breed ?? '';
    document.getElementById('edit_gender').value     = pig.gender;
    document.getElementById('edit_dob').value        = pig.date_of_birth ?? '';
    document.getElementById('edit_status').value     = pig.status;
    openModal('editModal');
}

function openDelete(id, tag) {
    document.getElementById('delete_animal_id').value = id;
    document.getElementById('delete_tag').textContent  = tag;
    openModal('deleteModal');
}

document.querySelectorAll('.modal-overlay').forEach(el => {
    el.addEventListener('click', function(e) {
        if (e.target === this) this.classList.remove('active');
    });
});
</script>

<?php require '../includes/footer.php'; ?>