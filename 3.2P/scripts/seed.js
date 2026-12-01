require('dotenv').config();
const mongoose = require('mongoose');
const Incident = require('../models/Incident');

const sampleCases = [
    {
        caseNumber: 2407,
        caseTitle: 'Suspicious Account Activity',
        reportedOn: '2026-11-18',
        workflowStatus: 'Under Review',
        incidentType: 'Account Compromise',
        events: [
            { eventCode: 'EV-2407-A', occurredAt: '09:10', eventTitle: 'Unusual Login Attempt', riskLevel: 'Medium', investigationNote: 'Several failed login attempts were detected from an unfamiliar network address.' },
            { eventCode: 'EV-2407-B', occurredAt: '09:18', eventTitle: 'New Device Authentication', riskLevel: 'Medium', investigationNote: 'The account was accessed successfully from a device not previously associated with the user.' },
            { eventCode: 'EV-2407-C', occurredAt: '09:27', eventTitle: 'Privilege Modification', riskLevel: 'High', investigationNote: 'Account permissions changed shortly after the unexpected authentication.' },
            { eventCode: 'EV-2407-D', occurredAt: '09:39', eventTitle: 'Unusual Data Transfer', riskLevel: 'High', investigationNote: 'A large volume of information was transferred to an unfamiliar destination.' },
            { eventCode: 'EV-2407-E', occurredAt: '09:52', eventTitle: 'Account Access Suspended', riskLevel: 'Low', investigationNote: 'The response team suspended the account while reviewing the activity.' }
        ]
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/incidentlens_db');
        await Incident.deleteMany({});
        await Incident.insertMany(sampleCases);
        console.log(`Seed complete: inserted ${sampleCases.length} IncidentLens case(s).`);
    } catch (error) {
        console.error('Database seeding failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
