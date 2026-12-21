const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { randomUUID } = require('crypto');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);

const PORT = 3000;
const MAX_ALERTS = 100;

app.use(express.static('public'));
app.use(express.json());

// Eight simulated cybersecurity incident scenarios
const incidentScenarios = [
    {
        title: 'Multiple Failed Login Attempts',
        category: 'Authentication',
        severity: 'High'
    },
    {
        title: 'Suspicious SSH Login',
        category: 'Authentication',
        severity: 'High'
    },
    {
        title: 'Port Scanning Activity',
        category: 'Network',
        severity: 'Medium'
    },
    {
        title: 'Unusual Outbound Traffic',
        category: 'Network',
        severity: 'High'
    },
    {
        title: 'Malware Detection',
        category: 'Malware',
        severity: 'Critical'
    },
    {
        title: 'DNS Anomaly Detected',
        category: 'Network',
        severity: 'Medium'
    },
    {
        title: 'Phishing URL Detected',
        category: 'Web Security',
        severity: 'High'
    },
    {
        title: 'Repeated Firewall Denials',
        category: 'Network',
        severity: 'Low'
    }
];

// Select a random incident scenario
function getRandomScenario() {
    const index = Math.floor(
        Math.random() * incidentScenarios.length
    );

    return incidentScenarios[index];
}

// Temporary in-memory incident records
const alerts = incidentScenarios.map((incident, index) => ({
    id: randomUUID(),
    ...incident,
    status: index % 4 === 0 ? 'Investigating' : 'Open',

    // Distribute initial incidents across the previous hour
    createdAt: new Date(
        Date.now() - (index * 7 * 60 * 1000)
    ).toISOString(),

    source: 'Simulated'
}));

// Add a new incident
function addIncident(incident) {
    const newAlert = {
        id: randomUUID(),
        ...incident,
        status: 'Open',
        createdAt: new Date().toISOString(),
        source: 'Simulated'
    };

    alerts.unshift(newAlert);

    if (alerts.length > MAX_ALERTS) {
        alerts.pop();
    }

    io.emit('alert:created', newAlert);

    console.log(
        `[SIMULATED INCIDENT] ${newAlert.severity}: ${newAlert.title}`
    );
}

// Generate incidents at random intervals
function scheduleNextIncident() {
    const delay = Math.floor(
        Math.random() * 7000
    ) + 5000;

    setTimeout(() => {
        const scenario = getRandomScenario();

        addIncident(scenario);

        scheduleNextIncident();
    }, delay);
}

// Handle new socket connections
io.on('connection', (socket) => {
    console.log(`Dashboard user connected: ${socket.id}`);

    // Send initial dashboard data to this client
    socket.emit('dashboard:initial-data', {
        alerts,
        connectedUsers: io.engine.clientsCount
    });

    // Update connected-user count
    io.emit('dashboard:user-count', io.engine.clientsCount);

    // Receive manually created alerts
    socket.on('alert:create', (data) => {
        const allowedCategories = [
            'Authentication',
            'Network',
            'Malware',
            'Data Security',
            'Web Security'
        ];

        if (
            !data ||
            typeof data.title !== 'string' ||
            !data.title.trim() ||
            data.title.trim().length > 120 ||
            !allowedCategories.includes(data.category) ||
            !['Low', 'Medium', 'High', 'Critical'].includes(data.severity)
        ) {
            socket.emit(
                'alert:error',
                'Invalid alert information.'
            );

            return;
        }

        addIncident({
            title: data.title.trim(),
            category: data.category,
            severity: data.severity
        });
    });

    // Update an existing incident
    socket.on('alert:update-status', (data) => {
        if (
            !data ||
            typeof data.id !== 'string' ||
            !['Open', 'Investigating', 'Resolved'].includes(data.status)
        ) {
            socket.emit(
                'alert:error',
                'Invalid status update.'
            );

            return;
        }

        const alert = alerts.find(
            item => item.id === data.id
        );

        if (!alert) {
            socket.emit(
                'alert:error',
                'Alert not found.'
            );

            return;
        }

        alert.status = data.status;

        io.emit('alert:updated', alert);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log(`Dashboard user disconnected: ${socket.id}`);

        io.emit('dashboard:user-count', io.engine.clientsCount);
    });
});

// Start automatic incident generation
scheduleNextIncident();

// Start HTTP server
httpServer.listen(PORT, () => {
    console.log(
        `SentinelOps running at http://localhost:${PORT}`
    );
});