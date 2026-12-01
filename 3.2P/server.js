require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Incident = require('./models/Incident');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/incidentlens_db';

app.use(express.json({ limit: '100kb' }));
app.use(express.static('Public'));

app.get('/api/health', (req, res) => {
    res.json({ server: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

// Read all incident cases from MongoDB.
app.get('/api/incidents', async (req, res) => {
    try {
        const incidents = await Incident.find().sort({ caseNumber: 1 }).lean();
        res.json(incidents);
    } catch (error) {
        res.status(500).json({ message: 'Unable to retrieve incidents.' });
    }
});

// Read one incident using its case number.
app.get('/api/incidents/:caseNumber', async (req, res) => {
    const caseNumber = Number(req.params.caseNumber);
    if (!Number.isInteger(caseNumber) || caseNumber < 1) {
        return res.status(400).json({ message: 'Case number must be a positive integer.' });
    }
    try {
        const incident = await Incident.findOne({ caseNumber }).lean();
        if (!incident) return res.status(404).json({ message: 'Incident not found.' });
        res.json(incident);
    } catch (error) {
        res.status(500).json({ message: 'Unable to retrieve the incident.' });
    }
});

// Create a case. Validation is performed by the Mongoose schema.
app.post('/api/incidents', async (req, res) => {
    try {
        const incident = await Incident.create(req.body);
        res.status(201).json(incident);
    } catch (error) {
        const status = error.code === 11000 ? 409 : 400;
        res.status(status).json({ message: error.code === 11000 ? 'That case number already exists.' : error.message });
    }
});

// Update an existing case by case number.
app.put('/api/incidents/:caseNumber', async (req, res) => {
    const caseNumber = Number(req.params.caseNumber);
    if (!Number.isInteger(caseNumber) || caseNumber < 1) return res.status(400).json({ message: 'Invalid case number.' });
    const allowedFields = ['caseTitle', 'reportedOn', 'workflowStatus', 'incidentType', 'events'];
    const updates = {};
    for (const field of allowedFields) if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field];
    if (Object.keys(updates).length === 0) return res.status(400).json({ message: 'No valid fields supplied for update.' });
    try {
        const incident = await Incident.findOneAndUpdate({ caseNumber }, updates, { new: true, runValidators: true });
        if (!incident) return res.status(404).json({ message: 'Incident not found.' });
        res.json(incident);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete a case by case number.
app.delete('/api/incidents/:caseNumber', async (req, res) => {
    const caseNumber = Number(req.params.caseNumber);
    if (!Number.isInteger(caseNumber) || caseNumber < 1) return res.status(400).json({ message: 'Invalid case number.' });
    try {
        const incident = await Incident.findOneAndDelete({ caseNumber });
        if (!incident) return res.status(404).json({ message: 'Incident not found.' });
        res.json({ message: `Case ${caseNumber} deleted.` });
    } catch (error) {
        res.status(500).json({ message: 'Unable to delete the incident.' });
    }
});

async function startServer() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB.');
        app.listen(PORT, () => console.log(`IncidentLens running at http://localhost:${PORT}`));
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        console.error('Check that MongoDB is running and MONGODB_URI in .env is correct.');
        process.exit(1);
    }
}

startServer();
