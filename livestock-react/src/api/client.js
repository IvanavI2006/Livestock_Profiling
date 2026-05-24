const BASE = 'http://localhost/Livestock_Profiling/api';

async function req(url, options = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return res.json();
}

export const api = {
  dashboard: () => req('/dashboard.php'),

  pigs: {
    list:   ()    => req('/pigs.php'),
    add:    (d)   => req('/pigs.php',    { method: 'POST',   body: JSON.stringify(d) }),
    update: (d)   => req('/pigs.php',    { method: 'PUT',    body: JSON.stringify(d) }),
    delete: (id)  => req('/pigs.php',    { method: 'DELETE', body: JSON.stringify({ animal_id: id }) }),
  },

  health: {
    list:   ()    => req('/health.php'),
    add:    (d)   => req('/health.php',  { method: 'POST',   body: JSON.stringify(d) }),
    update: (d)   => req('/health.php',  { method: 'PUT',    body: JSON.stringify(d) }),
    delete: (id)  => req('/health.php',  { method: 'DELETE', body: JSON.stringify({ record_id: id }) }),
  },

  vaccinations: {
    list:   ()    => req('/vaccinations.php'),
    add:    (d)   => req('/vaccinations.php', { method: 'POST',   body: JSON.stringify(d) }),
    update: (d)   => req('/vaccinations.php', { method: 'PUT',    body: JSON.stringify(d) }),
    delete: (id)  => req('/vaccinations.php', { method: 'DELETE', body: JSON.stringify({ vaccination_id: id }) }),
  },

  breeding: {
    list:   ()    => req('/breeding.php'),
    add:    (d)   => req('/breeding.php', { method: 'POST',   body: JSON.stringify(d) }),
    update: (d)   => req('/breeding.php', { method: 'PUT',    body: JSON.stringify(d) }),
    delete: (id)  => req('/breeding.php', { method: 'DELETE', body: JSON.stringify({ breeding_id: id }) }),
  },

  weightLog: {
    list:   ()    => req('/weight_log.php'),
    add:    (d)   => req('/weight_log.php', { method: 'POST',   body: JSON.stringify(d) }),
    update: (d)   => req('/weight_log.php', { method: 'PUT',    body: JSON.stringify(d) }),
    delete: (id)  => req('/weight_log.php', { method: 'DELETE', body: JSON.stringify({ log_id: id }) }),
  },
};
