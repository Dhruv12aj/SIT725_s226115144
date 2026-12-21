const socket = io();

const alertForm = document.getElementById('alertForm');
const alertList = document.getElementById('alertList');
const formMessage = document.getElementById('formMessage');

const totalAlerts = document.getElementById('totalAlerts');
const highAlerts = document.getElementById('highAlerts');
const investigatingAlerts = document.getElementById('investigatingAlerts');
const connectedUsers = document.getElementById('connectedUsers');
const connectionStatus = document.getElementById('connectionStatus');

let alerts = [];

let alertTrendChart;
let severityChart;

// Connection status
socket.on('connect', () => {
    connectionStatus.textContent = 'Live connection';
});

socket.on('disconnect', () => {
    connectionStatus.textContent = 'Disconnected';
});

// Calculate severity totals
function getSeverityCounts() {
    return ['Critical', 'High', 'Medium', 'Low'].map(severity =>
        alerts.filter(alert => alert.severity === severity).length
    );
}

// Calculate activity over the previous 60 minutes
function getTrendData() {
    const labels = [];
    const counts = [];

    const now = Date.now();
    const interval = 5 * 60 * 1000;

    for (let i = 11; i >= 0; i--) {
        const bucketEnd = now - (i * interval);
        const bucketStart = bucketEnd - interval;

        const label = new Date(bucketEnd).toLocaleTimeString('en', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const count = alerts.filter(alert => {
            const alertTime = new Date(alert.createdAt).getTime();

            return (
                !Number.isNaN(alertTime) &&
                alertTime >= bucketStart &&
                alertTime < bucketEnd
            );
        }).length;

        labels.push(label);
        counts.push(count);
    }

    return { labels, counts };
}

// Initialise charts
function initialiseCharts() {
    const trendCanvas = document.getElementById('alertTrendChart');
    const severityCanvas = document.getElementById('severityChart');

    if (typeof Chart === 'undefined') {
        console.error('Chart.js could not be loaded.');
        return;
    }

    const trend = getTrendData();

    // Live activity line chart
    alertTrendChart = new Chart(trendCanvas, {
        type: 'line',

        data: {
            labels: trend.labels,

            datasets: [{
                label: 'Security Alerts',
                data: trend.counts,

                borderColor: '#168b91',
                backgroundColor: 'rgba(22, 139, 145, 0.12)',

                fill: true,
                tension: 0.4,
                borderWidth: 2,

                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#168b91'
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            animation: {
                duration: 600
            },

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context =>
                            `${context.parsed.y} security incidents`
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,

                    ticks: {
                        precision: 0
                    },

                    grid: {
                        color: '#edf0f3'
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });

    // Severity breakdown doughnut chart
    severityChart = new Chart(severityCanvas, {
        type: 'doughnut',

        data: {
            labels: ['Critical', 'High', 'Medium', 'Low'],

            datasets: [{
                data: getSeverityCounts(),

                backgroundColor: [
                    '#762d83',
                    '#d94b50',
                    '#d99a2b',
                    '#27845c'
                ],

                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            cutout: '68%',

            plugins: {
                legend: {
                    position: 'bottom',

                    labels: {
                        usePointStyle: true,
                        padding: 18
                    }
                }
            }
        }
    });
}

// Refresh charts
function updateCharts() {
    if (!alertTrendChart || !severityChart) {
        return;
    }

    const trend = getTrendData();

    alertTrendChart.data.labels = trend.labels;

    alertTrendChart.data.datasets[0].data = trend.counts;

    alertTrendChart.update();

    severityChart.data.datasets[0].data = getSeverityCounts();

    severityChart.update();
}

// Update dashboard statistics
function updateStatistics() {
    totalAlerts.textContent = alerts.length;

    highAlerts.textContent = alerts.filter(
        alert => ['High', 'Critical'].includes(alert.severity)
    ).length;

    investigatingAlerts.textContent = alerts.filter(
        alert => alert.status === 'Investigating'
    ).length;

    updateCharts();
}

// Format date
function formatDate(value) {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? 'Time unavailable'
        : date.toLocaleString();
}

// Create incident card
function createAlertCard(alert) {
    const card = document.createElement('article');

    card.className = `alert-card ${alert.severity.toLowerCase()}`;

    const top = document.createElement('div');
    top.className = 'alert-top';

    const details = document.createElement('div');

    const title = document.createElement('h4');
    title.textContent = alert.title;

    const category = document.createElement('p');
    category.textContent = `Category: ${alert.category}`;

    const time = document.createElement('p');
    time.textContent = `Reported: ${formatDate(alert.createdAt)}`;

    details.append(title, category, time);

    const badge = document.createElement('span');

    badge.className = `severity ${alert.severity.toLowerCase()}`;
    badge.textContent = alert.severity;

    top.append(details, badge);

    const actions = document.createElement('div');
    actions.className = 'alert-actions';

    const statusText = document.createElement('p');
    statusText.textContent = `Status: ${alert.status}`;

    const statusSelect = document.createElement('select');

    ['Open', 'Investigating', 'Resolved'].forEach(status => {
        const option = document.createElement('option');

        option.value = status;
        option.textContent = status;

        statusSelect.appendChild(option);
    });

    statusSelect.value = alert.status;

    statusSelect.addEventListener('change', () => {
        socket.emit('alert:update-status', {
            id: alert.id,
            status: statusSelect.value
        });
    });

    actions.append(statusText, statusSelect);

    card.append(top, actions);

    return card;
}

// Render incidents
function renderAlerts() {
    alertList.replaceChildren();

    if (alerts.length === 0) {
        const empty = document.createElement('p');

        empty.className = 'empty-state';
        empty.textContent = 'No security incidents reported.';

        alertList.appendChild(empty);

        return;
    }

    alerts.forEach(alert => {
        alertList.appendChild(createAlertCard(alert));
    });
}

// Receive initial dashboard data
socket.on('dashboard:initial-data', data => {
    alerts = data.alerts || [];

    connectedUsers.textContent = data.connectedUsers;

    renderAlerts();
    updateStatistics();
});

// Connected user count
socket.on('dashboard:user-count', count => {
    connectedUsers.textContent = count;
});

// Receive new incidents
socket.on('alert:created', newAlert => {
    alerts.unshift(newAlert);

    // Keep the client-side history consistent with the server
    alerts = alerts.slice(0, 100);

    renderAlerts();
    updateStatistics();

    formMessage.textContent =
        'New security incident received.';
});

// Receive status updates
socket.on('alert:updated', updatedAlert => {
    alerts = alerts.map(alert =>
        alert.id === updatedAlert.id ? updatedAlert : alert
    );

    renderAlerts();
    updateStatistics();
});

// Receive errors
socket.on('alert:error', message => {
    formMessage.textContent = message;
});

// Submit manually created incident
alertForm.addEventListener('submit', event => {
    event.preventDefault();

    const title = document.getElementById('alertTitle').value.trim();

    const category = document.getElementById('alertCategory').value;

    const severity = document.getElementById('alertSeverity').value;

    if (!title || !category || !severity) {
        formMessage.textContent = 'Please complete all fields.';
        return;
    }

    socket.emit('alert:create', {
        title,
        category,
        severity
    });

    alertForm.reset();
});

// Refresh the rolling 60-minute graph every 10 seconds
setInterval(updateCharts, 10000);

// Start charts
initialiseCharts();