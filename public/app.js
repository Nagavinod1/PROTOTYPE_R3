const state = {
  dashboard: null,
  hospitals: [],
  bloodStocks: [],
  users: [],
};

const metricsGrid = document.getElementById('metrics-grid');
const hospitalTable = document.getElementById('hospital-table');
const bloodList = document.getElementById('blood-list');
const activityList = document.getElementById('activity-list');
const modeLabel = document.getElementById('mode-label');
const updatedLabel = document.getElementById('updated-label');
const refreshButton = document.getElementById('refresh-button');
const form = document.getElementById('request-form');
const formMessage = document.getElementById('form-message');

function formatTime(value) {
  if (!value) {
    return '--';
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

function badgeClassForBeds(available) {
  return available <= 10 ? 'status-pill status-warning' : 'status-pill status-good';
}

function renderMetrics(summary) {
  const metrics = [
    { label: 'Hospitals online', value: summary.hospitals },
    { label: 'Beds available', value: summary.bedsAvailable },
    { label: 'ICU beds available', value: summary.icuAvailable },
    { label: 'Blood units ready', value: summary.totalBloodUnits },
  ];

  metricsGrid.innerHTML = metrics
    .map(
      (metric) => `
        <article class="card metric">
          <span>${metric.label}</span>
          <strong>${metric.value}</strong>
        </article>
      `
    )
    .join('');
}

function renderHospitals(hospitals) {
  if (!hospitals.length) {
    hospitalTable.innerHTML = '<tr><td colspan="6"><div class="empty-state">No hospital records found.</div></td></tr>';
    return;
  }

  hospitalTable.innerHTML = hospitals
    .map((hospital) => {
      const bedClass = badgeClassForBeds(Number(hospital.bedsAvailable || 0));

      return `
        <tr>
          <td>
            <strong>${hospital.name}</strong>
            <span>${hospital.address}</span>
          </td>
          <td>${hospital.city}</td>
          <td>
            <span class="${bedClass}">${hospital.bedsAvailable} available</span>
            <div class="blood-meta">${hospital.bedsOccupied} occupied</div>
          </td>
          <td>${hospital.icuAvailable}</td>
          <td>${hospital.ventilatorAvailable}</td>
          <td>${hospital.contact}</td>
        </tr>
      `;
    })
    .join('');
}

function renderBloodStocks(bloodStocks) {
  if (!bloodStocks.length) {
    bloodList.innerHTML = '<div class="empty-state">No blood stock records found.</div>';
    return;
  }

  bloodList.innerHTML = bloodStocks
    .map((stock) => {
      const threshold = Number(stock.urgentThreshold || 0);
      const units = Number(stock.unitsAvailable || 0);
      const percentage = Math.min(100, Math.round((units / Math.max(threshold, units || 1)) * 100));
      const isCritical = units <= threshold;

      return `
        <article class="blood-card">
          <div class="blood-card-head">
            <div>
              <strong>${stock.bloodGroup}</strong>
              <div class="blood-meta">${stock.hospitalName}</div>
            </div>
            <span class="${isCritical ? 'status-pill status-warning' : 'status-pill status-good'}">
              ${units} units
            </span>
          </div>
          <div class="progress" aria-hidden="true">
            <div class="progress-bar" style="width: ${percentage}%"></div>
          </div>
          <div class="blood-meta">Urgent threshold: ${threshold} units | Last donated: ${formatTime(stock.lastDonatedAt)}</div>
        </article>
      `;
    })
    .join('');
}

function renderActivity(users) {
  if (!users.length) {
    activityList.innerHTML = '<div class="empty-state">No user records yet.</div>';
    return;
  }

  activityList.innerHTML = users
    .slice(0, 5)
    .map((user) => {
      return `
        <article class="activity-item">
          <div class="activity-head">
            <div>
              <strong>${user.fullName}</strong>
              <div class="activity-meta">${user.role} | ${user.requestedService}</div>
            </div>
            <span class="status-pill status-good">${user.status}</span>
          </div>
          <div class="activity-meta">
            ${user.phone}${user.preferredBloodGroup ? ` | Blood: ${user.preferredBloodGroup}` : ''}
            ${user.hospitalPreference ? ` | Hospital: ${user.hospitalPreference}` : ''}
          </div>
        </article>
      `;
    })
    .join('');
}

async function fetchJson(url, options) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed: ${response.status}`);
  }

  return response.json();
}

async function refreshDashboard() {
  try {
    const [dashboard, hospitals, bloodStocks, users] = await Promise.all([
      fetchJson('/api/dashboard'),
      fetchJson('/api/hospitals'),
      fetchJson('/api/blood-stocks'),
      fetchJson('/api/users'),
    ]);

    state.dashboard = dashboard;
    state.hospitals = hospitals;
    state.bloodStocks = bloodStocks;
    state.users = users;

    renderMetrics(dashboard.summary);
    renderHospitals(hospitals);
    renderBloodStocks(bloodStocks);
    renderActivity(users);
    modeLabel.textContent = dashboard.mode === 'mongodb' ? 'MongoDB connected' : 'Demo mode active';
    updatedLabel.textContent = formatTime(dashboard.updatedAt);
    formMessage.textContent = '';
  } catch (error) {
    formMessage.textContent = error.message;
    formMessage.style.color = 'var(--danger)';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(form).entries());

  try {
    await fetchJson('/api/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    form.reset();
    formMessage.style.color = 'var(--accent-2)';
    formMessage.textContent = 'Request submitted successfully.';
    await refreshDashboard();
  } catch (error) {
    formMessage.style.color = 'var(--danger)';
    formMessage.textContent = error.message;
  }
});

refreshButton.addEventListener('click', refreshDashboard);

refreshDashboard();
setInterval(refreshDashboard, 5000);
