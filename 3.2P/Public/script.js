// The browser requests incident data from the Express API.
// Database queries and data management are handled on the server.
fetch('/api/incidents/2407')
    .then(response => {
        if (!response.ok) throw new Error('Could not load incident from the server.');
        return response.json();
    })
    .then(incident => {
        document.getElementById('incident-title').textContent = incident.caseTitle;
        document.getElementById('incident-date').textContent = 'Reported: ' + incident.reportedOn;
        document.getElementById('incident-status').textContent = incident.workflowStatus;
        document.getElementById('event-count').textContent = incident.events.length;
        document.getElementById('high-count').textContent = incident.events.filter(event => event.riskLevel === 'High').length;

        const timeline = document.getElementById('timeline');
        timeline.replaceChildren();
        incident.events.forEach((event, index) => {
            const box = document.createElement('div');
            box.className = 'timeline-event';
            const time = document.createElement('span');
            time.className = 'event-time';
            time.textContent = event.occurredAt;
            const title = document.createElement('h6');
            const icon = document.createElement('i');
            icon.className = 'material-icons event-icon';
            icon.textContent = ['warning', 'login', 'admin_panel_settings', 'file_upload', 'lock'][index] || 'security';
            const eventName = document.createElement('span');
            eventName.textContent = event.eventTitle;
            title.append(icon, eventName);
            const severity = document.createElement('span');
            severity.className = 'severity ' + event.riskLevel.toLowerCase();
            severity.textContent = event.riskLevel;
            box.append(time, title, severity);
            box.addEventListener('click', () => {
                document.querySelectorAll('.timeline-event').forEach(item => item.classList.remove('selected'));
                box.classList.add('selected');
                document.getElementById('detail-title').textContent = event.eventTitle;
                document.getElementById('detail-time').textContent = 'Time: ' + event.occurredAt;
                document.getElementById('detail-description').textContent = event.investigationNote;
                const detailSeverity = document.getElementById('detail-severity');
                detailSeverity.replaceChildren();
                const badge = document.createElement('span');
                badge.className = 'severity ' + event.riskLevel.toLowerCase();
                badge.textContent = event.riskLevel + ' Risk';
                detailSeverity.appendChild(badge);
            });
            timeline.appendChild(box);
        });
        if (incident.events.length) timeline.firstElementChild.click();
    })
    .catch(error => {
        console.error(error);
        document.getElementById('incident-title').textContent = 'Unable to load incident';
        document.getElementById('timeline').textContent = 'Check that the server and MongoDB are running and that the sample data has been seeded.';
    });
